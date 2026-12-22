'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { modelRefSchema } from '@/modules/core/llm';
import { scoreById } from './pipeline/scoreById';
import type { SaveResult } from './types';

const scoreSchema = z.object({
  id: z.string().min(1),
  model: modelRefSchema,
});

export const scoreVacancy = async (
  input: z.infer<typeof scoreSchema>,
): Promise<SaveResult> => {
  const parsed = scoreSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const result = await scoreById(parsed.data.id, parsed.data.model);
  revalidatePath('/jobs');
  return result;
};
