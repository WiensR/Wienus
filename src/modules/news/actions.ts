'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { toUrl } from '@/modules/core/links';
import type { SaveResult } from '@/modules/core/types';
import { getFeeds } from './db/queries';
import { newsFeeds } from './db/schema';
import { findFeed } from './pipeline/findFeed';
import { refreshFeed } from './pipeline/refreshFeed';

const addSchema = z.object({
  link: z.string().trim().min(1, 'Вставь ссылку или @имя канала').max(500),
  title: z.string().trim().max(100, 'Название слишком длинное'),
});

export const addFeed = async (form: FormData): Promise<SaveResult> => {
  const parsed = addSchema.safeParse({
    link: form.get('link'),
    title: form.get('title'),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const url = toUrl(parsed.data.link);
  if (!url) return { ok: false, error: 'Не похоже на ссылку или канал' };

  const found = await findFeed(url).catch((err) => {
    console.error(`Failed to open ${url}:`, err);
    return null;
  });
  if (!found) return { ok: false, error: 'Не нашли ленту по этой ссылке' };

  const feed = workspaceDb
    .insert(newsFeeds)
    .values({
      id: crypto.randomUUID(),
      ...found,
      title: parsed.data.title || found.title,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .returning()
    .get();

  if (!feed) return { ok: false, error: 'Эта подписка уже есть' };

  await refreshFeed(feed);
  revalidatePath('/news', 'layout');
  return { ok: true };
};

export const deleteFeed = async (id: string) => {
  workspaceDb
    .delete(newsFeeds)
    .where(eq(newsFeeds.id, z.string().parse(id)))
    .run();

  revalidatePath('/news', 'layout');
};

export const refreshNews = async () => {
  await Promise.all(getFeeds().map(refreshFeed));
  revalidatePath('/news', 'layout');
};
