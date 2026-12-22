'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { modelRefSchema } from '@/modules/core/llm';
import { fetchChannelPosts, type ChannelPost } from '@/modules/core/telegram';
import { jobSources } from './db/schema';
import { createVacancy } from './pipeline/createVacancy';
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

const KEYWORDS = /front-?\s?end|фронт|vue|nuxt/i;
const isRelevant = (text: string) => text.length >= 100 && KEYWORDS.test(text);

const skipBadAnswer = (err: unknown) => {
  if (!String(err).includes('Error parsing response')) throw err;

  console.error('Skipped a post, bad model answer:', err);
  return null;
};

export const collectSource = async (
  input: z.infer<typeof collectSchema>,
): Promise<CollectResult> => {
  const parsed = collectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const { id, model } = parsed.data;
  const source = workspaceDb
    .select()
    .from(jobSources)
    .where(eq(jobSources.id, id))
    .get();

  if (source?.kind !== 'telegram') {
    return { ok: false, error: 'Это не публичный канал' };
  }

  const update = (values: Partial<typeof jobSources.$inferInsert>) =>
    workspaceDb
      .update(jobSources)
      .set(values)
      .where(eq(jobSources.id, id))
      .run();

  let posts: ChannelPost[];

  try {
    posts = await fetchChannelPosts(source.url);
  } catch (err) {
    console.error(`Failed to read ${source.url}:`, err);
    return { ok: false, error: `${source.title}: канал не открылся` };
  }

  if (posts.length === 0) {
    return { ok: false, error: `${source.title}: постов не видно` };
  }

  const fresh = posts
    .filter((post) => post.id > source.lastPostId)
    .sort((a, b) => a.id - b.id);
  let added = 0;

  try {
    for (const post of fresh) {
      if (isRelevant(post.text)) {
        const vacancyId = await createVacancy(
          { ...post, source: source.title },
          model,
        ).catch(skipBadAnswer);
        if (vacancyId) added += 1;
      }

      update({ lastPostId: post.id });
    }
  } catch (err) {
    console.error(`Failed to parse posts of ${source.url}:`, err);
    refresh();
    return {
      ok: false,
      error: `${source.title}: модель не отвечает, добавлено ${added}`,
    };
  }

  update({ checkedAt: new Date().toISOString() });
  refresh();
  return { ok: true, added };
};
