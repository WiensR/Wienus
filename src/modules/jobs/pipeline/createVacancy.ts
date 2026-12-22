import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { vacancies } from '../db/schema';
import { NO_COMPANY } from '../types';
import { parseVacancy } from './parseVacancy';

type NewVacancy = {
  text: string;
  url?: string;
  source: string;
  publishedAt: string;
};

export const createVacancy = async (
  { text, url, source, publishedAt }: NewVacancy,
  model: ModelRef,
): Promise<string | null> => {
  const data = await parseVacancy(text, model);
  if (!data.isVacancy || !data.title.trim()) return null;

  const id = crypto.randomUUID();

  const { changes } = workspaceDb
    .insert(vacancies)
    .values({
      id,
      title: data.title.trim(),
      company: data.company?.trim() || NO_COMPANY,
      url,
      description: text,
      salaryFrom: data.salaryFrom && Math.round(data.salaryFrom),
      salaryTo: data.salaryTo && Math.round(data.salaryTo),
      currency: data.currency ?? 'RUB',
      source,
      publishedAt: publishedAt.slice(0, 10),
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .run();

  return changes > 0 ? id : null;
};
