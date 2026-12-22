import { workspaceDb } from '@/modules/core/db';
import { mockVacancies } from '../mocks';
import { vacancies } from './schema';

export const seedVacancies = () => {
  const existing = workspaceDb.select().from(vacancies).limit(1).get();
  if (existing) return;

  const createdAt = new Date().toISOString();

  workspaceDb
    .insert(vacancies)
    .values(mockVacancies.map((v) => ({ ...v, createdAt })))
    .run();
};
