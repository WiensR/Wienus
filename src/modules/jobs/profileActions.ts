'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { jobProfile } from './db/schema';
import { workFormats, type SaveResult } from './types';

const profileSchema = z.object({
  resume: z.string().trim().max(50000, 'Резюме слишком длинное'),
  skills: z.string().transform((value) => {
    const skills = value.split(/[,\n]/).map((skill) => skill.trim());
    return [...new Set(skills.filter(Boolean))];
  }),
  salaryFrom: z
    .string()
    .regex(/^[\d\s]*$/, 'Зарплата: только цифры, например 300000')
    .transform((value) => Number(value.replace(/\s/g, '')) || null),
  formats: z.array(z.enum(workFormats)),
  notes: z.string().trim().max(5000, 'Пожелания слишком длинные'),
});

export const saveProfile = async (form: FormData): Promise<SaveResult> => {
  const parsed = profileSchema.safeParse({
    resume: form.get('resume'),
    skills: form.get('skills'),
    salaryFrom: form.get('salaryFrom'),
    formats: form.getAll('formats'),
    notes: form.get('notes'),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const values = { ...parsed.data, updatedAt: new Date().toISOString() };

  workspaceDb
    .insert(jobProfile)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: jobProfile.id, set: values })
    .run();

  revalidatePath('/jobs/profile');
  return { ok: true };
};
