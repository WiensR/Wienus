'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { modelRefSchema } from '@/modules/core/llm';
import { jobProfile } from './db/schema';
import { parseResume } from './pipeline/parseResume';
import { workFormats, type SaveResult, type SkillsResult } from './types';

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

const extractSchema = z.object({
  resume: z
    .string()
    .trim()
    .min(80, 'Резюме слишком короткое, нужно от 80 символов')
    .max(50000, 'Резюме слишком длинное'),
  model: modelRefSchema,
});

export const extractSkills = async (
  input: z.infer<typeof extractSchema>,
): Promise<SkillsResult> => {
  const parsed = extractSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  try {
    const skills = await parseResume(parsed.data.resume, parsed.data.model);

    if (skills.length === 0) {
      return { ok: false, error: 'Модель не нашла навыков в резюме' };
    }

    return { ok: true, skills };
  } catch (err) {
    console.error('Failed to extract skills:', err);
    return {
      ok: false,
      error: 'Модель не справилась. Проверь, запущена ли Ollama',
    };
  }
};
