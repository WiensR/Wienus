'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import type { SaveResult } from '@/modules/core/types';
import { buildDigest } from './pipeline/buildDigest';
import { saveNewsSettings } from './db/queries';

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
const autoSchema = z.object({
  enabled: z.boolean(),
  model: modelRefSchema,
});

export const setDigestAuto = async (
  input: z.infer<typeof autoSchema>,
): Promise<SaveResult> => {
  const parsed = autoSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  saveNewsSettings(
    parsed.data.enabled
      ? { digestModel: JSON.stringify(parsed.data.model) }
      : { digestModel: null },
  );
  revalidatePath('/news/digest');
  return { ok: true };
};
