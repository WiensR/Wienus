'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { SaveResult } from '@/modules/core/types';
import { marketWatch } from '../db/schema';
import { snapshotWatch } from './snapshot';

const addSchema = z.object({
  label: z.string().trim().min(1, 'Нужно название').max(60),
  keyword: z.string().trim().min(2, 'Слишком короткий запрос').max(80),
});

export const addWatch = async (
  input: z.infer<typeof addSchema>,
): Promise<SaveResult> => {
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const id = crypto.randomUUID();

  try {
    workspaceDb
      .insert(marketWatch)
      .values({
        id,
        label: parsed.data.label,
        keyword: parsed.data.keyword,
        createdAt: new Date().toISOString(),
      })
      .run();
  } catch {
    return { ok: false, error: 'Такое слово уже отслеживается' };
  }

  await snapshotWatch(id, parsed.data.keyword);
  revalidatePath('/jobs/market');
  return { ok: true };
};

export const deleteWatch = async (id: string) => {
  workspaceDb.delete(marketWatch).where(eq(marketWatch.id, id)).run();
  revalidatePath('/jobs/market');
};
