'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { vacancies, vacancyState, vacancyEvents } from './db/schema';
import { findPublishedAt } from './pipeline/findPublishedAt';
import { fetchPageText } from '@/modules/core/fetchPage';
import { modelRefSchema } from '@/modules/core/llm';
import { createVacancy } from './pipeline/createVacancy';
import { jobStages } from './types';
import type {
  ImportResult,
  VacancyState,
  JobStage,
  VacancyEvent,
} from './types';

const inputSchema = z.object({
  id: z.string().min(1),
  isRead: z.boolean(),
  reaction: z.enum(['none', 'like', 'not_fit']),
});

export const saveVacancyState = async (id: string, state: VacancyState) => {
  const input = inputSchema.parse({ id, ...state });
  const now = new Date().toISOString();

  const values = {
    readAt: input.isRead ? now : null,
    reaction: input.reaction,
    updatedAt: now,
  };

  workspaceDb
    .insert(vacancyState)
    .values({ vacancyId: input.id, ...values })
    .onConflictDoUpdate({ target: vacancyState.vacancyId, set: values })
    .run();

  revalidatePath('/jobs');
};

const isHttpUrl = (value: string) =>
  /^https?:\/\//.test(value) && URL.canParse(value);

const importSchema = z.object({
  text: z.string().trim().max(50000, 'Текст слишком длинный'),
  url: z.string().refine((v) => v === '' || isHttpUrl(v), 'Проверь ссылку'),
  model: modelRefSchema,
});

const normalizeUrl = (raw: string) => {
  const url = new URL(raw);
  url.hash = '';
  if (/(^|\.)hh\.ru$/.test(url.hostname)) url.search = '';
  return url;
};

export const importVacancy = async (
  input: z.infer<typeof importSchema>,
): Promise<ImportResult> => {
  const parsed = importSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const url = parsed.data.url ? normalizeUrl(parsed.data.url) : null;

  if (url) {
    const existing = workspaceDb
      .select({ id: vacancies.id })
      .from(vacancies)
      .where(eq(vacancies.url, url.href))
      .get();

    if (existing) return { ok: false, error: 'Эта вакансия уже добавлена' };
  }

  let text = parsed.data.text;

  if (!text && url) {
    const pageText = await fetchPageText(url.href);
    if (!pageText) {
      return { ok: false, error: 'Сайт не отдал страницу. Вставь текст' };
    }
    text = pageText.slice(0, 50000);
  }

  if (text.length < 50) {
    return { ok: false, error: 'Нужна ссылка или текст от 50 символов' };
  }

  try {
    const id = await createVacancy(
      {
        text,
        url: url?.href,
        source: url?.hostname.replace(/^www\./, '') ?? 'Вручную',
        publishedAt: findPublishedAt(text) ?? new Date().toISOString(),
      },
      parsed.data.model,
    );

    if (!id) {
      return {
        ok: false,
        error: 'Вакансия не нашлась. Вставь её текст целиком',
      };
    }

    revalidatePath('/jobs');
    return { ok: true, id };
  } catch (err) {
    console.error('Failed to import vacancy:', err);
    return {
      ok: false,
      error: 'Модель не справилась. Проверь, запущена ли Ollama',
    };
  }
};

export const deleteVacancy = async (id: string) => {
  const vacancyId = z.string().min(1).parse(id);

  workspaceDb.delete(vacancies).where(eq(vacancies.id, vacancyId)).run();

  revalidatePath('/jobs');
};

const stageSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(jobStages),
  nextStepAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате ГГГГ-ММ-ДД')
    .nullable(),
});

export const saveStage = async (
  id: string,
  stage: JobStage,
  nextStepAt: string | null,
): Promise<VacancyEvent | null> => {
  const input = stageSchema.parse({ id, stage, nextStepAt });
  const now = new Date().toISOString();

  const existing = workspaceDb
    .select()
    .from(vacancyState)
    .where(eq(vacancyState.vacancyId, input.id))
    .get();

  const previousStage = existing?.stage ?? 'none';

  const values = {
    stage: input.stage,
    stageAt: previousStage === input.stage ? (existing?.stageAt ?? now) : now,
    nextStepAt: input.nextStepAt,
    updatedAt: now,
  };

  workspaceDb
    .insert(vacancyState)
    .values({ vacancyId: input.id, ...values })
    .onConflictDoUpdate({ target: vacancyState.vacancyId, set: values })
    .run();

  let event: VacancyEvent | null = null;

  if (previousStage !== input.stage) {
    event = { id: crypto.randomUUID(), stage: input.stage, createdAt: now };

    workspaceDb
      .insert(vacancyEvents)
      .values({ ...event, vacancyId: input.id })
      .run();
  }

  revalidatePath('/jobs');
  return event;
};
