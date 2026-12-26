'use server';

import { z } from 'zod';
import { getModelSettings } from '@/modules/core/modelSettings';
import { findTerm, saveTerm } from './db/queries';
import { defineTerm } from './pipeline/defineTerm';

const schema = z.object({
  term: z.string().trim().min(2).max(200),
});

export type TermExplanation =
  | { ok: true; definition: string; source: string }
  | { ok: false; error: string };

export const explainTerm = async (
  input: z.infer<typeof schema>,
): Promise<TermExplanation> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Некорректный термин' };
  }

  const term = parsed.data.term;
  const cached = findTerm(term);
  if (cached) {
    return {
      ok: true,
      definition: cached.definition,
      source: cached.source ?? '',
    };
  }

  const model = getModelSettings().chatModel;
  if (!model) {
    return { ok: false, error: 'Выбери модель чата в /settings' };
  }

  try {
    const definition = await defineTerm(term, model);
    if (!definition) {
      return { ok: false, error: 'Модель не смогла объяснить это слово' };
    }

    const source = `${model.providerId}:${model.key}`;
    saveTerm(term, definition, source);
    return { ok: true, definition, source };
  } catch (err) {
    console.error('Term definition failed:', err);
    return { ok: false, error: 'Модель не справилась. Проверь Ollama' };
  }
};
