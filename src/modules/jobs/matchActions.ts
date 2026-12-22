'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { modelRefSchema } from '@/modules/core/llm';
import { getProfile } from './db/queries';
import { vacancies } from './db/schema';
import { assessVacancy } from './pipeline/assessVacancy';
import { calcMatch } from './pipeline/calcMatch';
import type { SaveResult } from './types';

const scoreSchema = z.object({
  id: z.string().min(1),
  model: modelRefSchema,
});

export const scoreVacancy = async (
  input: z.infer<typeof scoreSchema>,
): Promise<SaveResult> => {
  const parsed = scoreSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const { id, model } = parsed.data;
  const profile = getProfile();
  if (profile.skills.length === 0) {
    return { ok: false, error: 'Сначала заполни навыки в профиле' };
  }

  const vacancy = workspaceDb
    .select()
    .from(vacancies)
    .where(eq(vacancies.id, id))
    .get();

  if (!vacancy?.description) {
    return { ok: false, error: 'У вакансии нет текста, оценить нечего' };
  }

  try {
    const assessment = await assessVacancy(vacancy.description, profile, model);

    if (assessment.requirements.length === 0) {
      return { ok: false, error: 'Модель не нашла требований в тексте' };
    }

    workspaceDb
      .update(vacancies)
      .set(calcMatch(assessment, vacancy, profile))
      .where(eq(vacancies.id, id))
      .run();

    revalidatePath('/jobs');
    return { ok: true };
  } catch (err) {
    console.error('Failed to score vacancy:', err);
    return {
      ok: false,
      error: 'Модель не справилась. Проверь, запущена ли Ollama',
    };
  }
};
