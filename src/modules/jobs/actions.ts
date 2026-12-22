'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { vacancyState } from './db/schema';
import type { VacancyState } from './types';

const inputSchema = z.object({
  id: z.string().min(1),
  isRead: z.boolean(),
  reaction: z.enum(['none', 'like', 'not_fit']),
});

export const saveVacancyState = async (id: string, state: VacancyState) => {
  const input = inputSchema.parse({ id, ...state });
  const now = new Date().toISOString();

  const values = {
    readAt: input.isRead ? now : null,
    reaction: input.reaction,
    updatedAt: now,
  };

  workspaceDb
    .insert(vacancyState)
    .values({ vacancyId: input.id, ...values })
    .onConflictDoUpdate({ target: vacancyState.vacancyId, set: values })
    .run();

  revalidatePath('/jobs');
};
