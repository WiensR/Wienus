'use server';

import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import { translateItems } from './translate';

const inputSchema = z.object({
  model: modelRefSchema,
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

  return translateItems(parsed.data.items, parsed.data.model);
};
