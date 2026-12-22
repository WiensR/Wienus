import 'server-only';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { getProfile } from '../db/queries';
import { vacancies } from '../db/schema';
import type { SaveResult } from '../types';
import { assessVacancy } from './assessVacancy';
import { calcMatch } from './calcMatch';

export const scoreById = async (
  id: string,
  model: ModelRef,
): Promise<SaveResult> => {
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

    return { ok: true };
  } catch (err) {
    console.error('Failed to score vacancy:', err);
    return {
      ok: false,
      error: 'Модель не справилась. Проверь, запущена ли Ollama',
    };
  }
};
