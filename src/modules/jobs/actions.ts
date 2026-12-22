'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { vacancies, vacancyState } from './db/schema';
import { parseVacancy } from './pipeline/parseVacancy';
import { findPublishedAt } from './pipeline/findPublishedAt';
import { NO_COMPANY, type ImportResult, type VacancyState } from './types';
import { fetchPageText } from '@/modules/core/fetchPage';
import { modelRefSchema } from '@/modules/core/llm';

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

  const { model } = parsed.data;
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
    const data = await parseVacancy(text, model);

    if (!data.isVacancy || !data.title.trim()) {
      return {
        ok: false,
        error: 'Вакансия не нашлась. Вставь её текст целиком',
      };
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    workspaceDb
      .insert(vacancies)
      .values({
        id,
        title: data.title.trim(),
        company: data.company?.trim() || NO_COMPANY,
        url: url?.href,
        description: text,
        salaryFrom: data.salaryFrom && Math.round(data.salaryFrom),
        salaryTo: data.salaryTo && Math.round(data.salaryTo),
        currency: data.currency ?? 'RUB',
        source: url?.hostname.replace(/^www\./, '') ?? 'Вручную',
        publishedAt: findPublishedAt(text) ?? now.slice(0, 10),
        createdAt: now,
      })
      .run();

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
