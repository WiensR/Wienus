'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import type { SaveResult } from '@/modules/core/types';
import { saveNewsSettings } from './db/queries';

const schema = z.object({
  enabled: z.boolean(),
  model: modelRefSchema,
});

export const setEmbedAuto = async (
  input: z.infer<typeof schema>,
): Promise<SaveResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  saveNewsSettings(
    parsed.data.enabled
      ? { embedModel: JSON.stringify(parsed.data.model) }
      : { embedModel: null },
  );
  revalidatePath('/news', 'layout');
  return { ok: true };
};
