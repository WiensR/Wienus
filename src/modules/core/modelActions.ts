'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from './llm';
import type { SaveResult } from './types';
import { saveModelSettings } from './modelSettings';

const schema = z.object({
  chatModel: modelRefSchema.nullable(),
  embeddingModel: modelRefSchema.nullable(),
});

export const saveModels = async (
  input: z.infer<typeof schema>,
): Promise<SaveResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  saveModelSettings({
    chatModel: parsed.data.chatModel
      ? JSON.stringify(parsed.data.chatModel)
      : null,
    embeddingModel: parsed.data.embeddingModel
      ? JSON.stringify(parsed.data.embeddingModel)
      : null,
  });

  revalidatePath('/settings');
  revalidatePath('/', 'layout');
  return { ok: true };
};
