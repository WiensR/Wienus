'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import type { SaveResult } from '@/modules/core/types';
import { buildDigest } from './pipeline/buildDigest';

const inputSchema = z.object({ model: modelRefSchema });

export const makeDigest = async (
  input: z.infer<typeof inputSchema>,
): Promise<SaveResult> => {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const result = await buildDigest(parsed.data.model);
  revalidatePath('/news/digest');
  return result;
};
