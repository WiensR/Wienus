'use server';

import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { researchModes, researchReports } from './db/schema';
import { runResearch } from './pipeline/runResearch';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';

const startSchema = z.object({
  question: z.string().trim().min(10, 'Напиши вопрос подробнее'),
  mode: z.enum(researchModes),
});

export type StartResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

export const startResearch = async (
  input: z.infer<typeof startSchema>,
): Promise<StartResult> => {
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const id = crypto.randomUUID();

  workspaceDb
    .insert(researchReports)
    .values({
      id,
      question: parsed.data.question,
      mode: parsed.data.mode,
      status: 'running',
      report: '',
      sources: [],
      error: null,
      createdAt: new Date().toISOString(),
    })
    .run();

  void runResearch(id, parsed.data.question, parsed.data.mode);

  revalidatePath('/research');
  return { ok: true, id };
};

export const deleteReport = async (id: string) => {
  workspaceDb.delete(researchReports).where(eq(researchReports.id, id)).run();
  revalidatePath('/research');
};
