import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { Vacancy, VacancyState } from '../types';
import { vacancies, vacancyState } from './schema';

export const getJobs = () => {
  const rows = workspaceDb
    .select()
    .from(vacancies)
    .leftJoin(vacancyState, eq(vacancyState.vacancyId, vacancies.id))
    .orderBy(desc(vacancies.publishedAt), desc(vacancies.createdAt))
    .all();

  const list: Vacancy[] = rows.map((row) => row.vacancies);
  const states: Record<string, VacancyState> = {};

  rows.forEach((row) => {
    if (!row.vacancy_state) return;

    states[row.vacancies.id] = {
      isRead: row.vacancy_state.readAt !== null,
      reaction: row.vacancy_state.reaction,
    };
  });

  return { vacancies: list, states };
};
