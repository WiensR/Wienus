'use server';

import { z } from 'zod';
import { getModelSettings } from '@/modules/core/modelSettings';
import { semanticSearch, type SemanticHit } from './pipeline/semanticSearch';

const schema = z.object({
  query: z.string().trim().min(2, 'Введи запрос длиннее одного символа'),
});

export type SearchResult =
  | { ok: true; hits: SemanticHit[] }
  | { ok: false; error: string };

export const searchVacancies = async (
  input: z.infer<typeof schema>,
): Promise<SearchResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const model = getModelSettings().embeddingModel;
  if (!model) {
    return { ok: false, error: 'Выбери модель эмбеддингов в /settings' };
  }

  return semanticSearch(parsed.data.query, model);
};
