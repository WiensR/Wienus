'use server';

import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import { getModelSettings } from '@/modules/core/modelSettings';
import { translateItems } from './translate';

const inputSchema = z.object({
  model: modelRefSchema.optional(),
  items: z.array(
    z.object({
      url: z.string(),
      title: z.string(),
      content: z.string(),
      thumbnail: z.string(),
    }),
  ),
});

export const translateDiscover = async (
  input: z.infer<typeof inputSchema>,
): Promise<z.infer<typeof inputSchema>['items']> => {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  const model = parsed.data.model ?? getModelSettings().chatModel;
  if (!model) return parsed.data.items;

  return translateItems(parsed.data.items, model);
};
