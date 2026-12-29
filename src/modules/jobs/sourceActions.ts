'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { modelRefSchema } from '@/modules/core/llm';
import { saveJobSettings } from './db/queries';
import { jobSources } from './db/schema';
import { collectChannel } from './pipeline/collectChannel';
import { isMailConfigured } from '@/modules/core/mail';
import { parseSource } from './pipeline/parseSource';
import type { CollectResult, SaveResult } from './types';

const addSchema = z.object({
  link: z.string().trim().min(1, 'Вставь ссылку или @имя канала').max(500),
  title: z.string().trim().max(100, 'Название слишком длинное'),
});

const refresh = () => {
  revalidatePath('/jobs');
  revalidatePath('/jobs/sources');
};

export const addSource = async (form: FormData): Promise<SaveResult> => {
  const parsed = addSchema.safeParse({
    link: form.get('link'),
    title: form.get('title'),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const source = parseSource(parsed.data.link);
  if (!source) return { ok: false, error: 'Не похоже на ссылку или канал' };

  if (source.kind === 'email' && !isMailConfigured()) {
    return {
      ok: false,
      error:
        'Почта не настроена: заполни IMAP_HOST, IMAP_PORT, IMAP_USER, IMAP_PASS в .env',
    };
  }

  const { changes } = workspaceDb
    .insert(jobSources)
    .values({
      id: crypto.randomUUID(),
      ...source,
      title: parsed.data.title || source.title,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .run();

  if (changes === 0) return { ok: false, error: 'Этот источник уже есть' };

  refresh();
  return { ok: true };
};

export const markSourceChecked = async (id: string) => {
  workspaceDb
    .update(jobSources)
    .set({ checkedAt: new Date().toISOString() })
    .where(eq(jobSources.id, z.string().parse(id)))
    .run();

  refresh();
};

export const deleteSource = async (id: string) => {
  workspaceDb
    .delete(jobSources)
    .where(eq(jobSources.id, z.string().parse(id)))
    .run();

  refresh();
};

const collectSchema = z.object({
  id: z.string().min(1),
  model: modelRefSchema,
});

export const collectSource = async (
  input: z.infer<typeof collectSchema>,
): Promise<CollectResult> => {
  const parsed = collectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const result = await collectChannel(parsed.data.id, parsed.data.model);
  refresh();
  return result;
};

const autoCollectSchema = z.object({
  enabled: z.boolean(),
  model: modelRefSchema,
});

export const setAutoCollect = async (
  input: z.infer<typeof autoCollectSchema>,
): Promise<SaveResult> => {
  const parsed = autoCollectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  saveJobSettings({
    autoCollect: parsed.data.enabled,
    model: parsed.data.model,
  });
  refresh();
  return { ok: true };
};
