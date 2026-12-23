'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { getModelSettings } from '@/modules/core/modelSettings';
import { getProfile } from '../db/queries';
import { companyLeads } from '../db/schema';
import { assessCompany } from '../pipeline/assessCompany';
import type { SaveResult } from '../types';

const leadSchema = z.object({
  domain: z.string().min(3),
  url: z.string().url(),
  title: z.string().min(1),
  snippet: z.string().default(''),
  query: z.string().nullable().default(null),
});

export const saveLead = async (
  input: z.infer<typeof leadSchema>,
): Promise<SaveResult> => {
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const { changes } = workspaceDb
    .insert(companyLeads)
    .values({
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .run();

  if (changes === 0) return { ok: false, error: 'Эта компания уже сохранена' };

  revalidatePath('/jobs/companies');
  return { ok: true };
};

export const deleteLead = async (id: string) => {
  workspaceDb
    .delete(companyLeads)
    .where(eq(companyLeads.id, z.string().min(1).parse(id)))
    .run();
  revalidatePath('/jobs/companies');
};

export const scoreLead = async (id: string): Promise<SaveResult> => {
  const lead = workspaceDb
    .select()
    .from(companyLeads)
    .where(eq(companyLeads.id, z.string().min(1).parse(id)))
    .get();

  if (!lead) return { ok: false, error: 'Компания не найдена' };

  const profile = getProfile();
  if (profile.skills.length === 0) {
    return { ok: false, error: 'Сначала заполни навыки в профиле' };
  }

  const model = getModelSettings().chatModel;
  if (!model) return { ok: false, error: 'Выбери модель чата в /settings' };

  try {
    const assessment = await assessCompany(
      { domain: lead.domain, title: lead.title, snippet: lead.snippet },
      profile,
      model,
    );

    workspaceDb
      .update(companyLeads)
      .set({ fit: Math.round(assessment.fit), fitNote: assessment.note })
      .where(eq(companyLeads.id, lead.id))
      .run();

    revalidatePath('/jobs/companies');
    return { ok: true };
  } catch (err) {
    console.error('Company scoring failed:', err);
    return { ok: false, error: 'Модель не справилась. Проверь Ollama' };
  }
};
