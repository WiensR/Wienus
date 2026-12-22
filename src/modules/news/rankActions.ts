'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import type { SaveResult } from '@/modules/core/types';
import { rankNews } from './pipeline/rankNews';

const inputSchema = z.object({ model: modelRefSchema });

export const rankNewsAction = async (
  input: z.infer<typeof inputSchema>,
): Promise<SaveResult> => {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const result = await rankNews(parsed.data.model);
  revalidatePath('/news', 'layout');
  return result;
};
