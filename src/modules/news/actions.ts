'use server';

import { and, eq, isNull } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { toUrl } from '@/modules/core/links';
import type { SaveResult } from '@/modules/core/types';
import { getFeeds } from './db/queries';
import { newsFeeds, newsItems } from './db/schema';
import { findFeed } from './pipeline/findFeed';
import { refreshFeed } from './pipeline/refreshFeed';
import { newsReactions, type NewsReaction } from './types';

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

const topicSchema = z
  .string()
  .trim()
  .min(2, 'Напиши тему, хотя бы два символа')
  .max(100, 'Тема слишком длинная');

export const addTopic = async (
  _previous: string | null,
  form: FormData,
): Promise<string | null> => {
  const parsed = topicSchema.safeParse(form.get('topic'));
  if (!parsed.success) return parsed.error.issues[0].message;

  const feed = workspaceDb
    .insert(newsFeeds)
    .values({
      id: crypto.randomUUID(),
      kind: 'topic',
      title: parsed.data,
      url: `/?q=${encodeURIComponent(parsed.data)}`,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .returning()
    .get();

  if (!feed) return 'За этой темой ты уже следишь';

  await refreshFeed(feed);
  revalidatePath('/news', 'layout');
  return null;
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

export const markRead = async (id: string) => {
  workspaceDb
    .update(newsItems)
    .set({ readAt: new Date().toISOString() })
    .where(eq(newsItems.id, z.string().parse(id)))
    .run();

  revalidatePath('/news', 'layout');
};

export const markAllRead = async (feedId?: string) => {
  const id = z.string().optional().parse(feedId);

  workspaceDb
    .update(newsItems)
    .set({ readAt: new Date().toISOString() })
    .where(
      and(isNull(newsItems.readAt), id ? eq(newsItems.feedId, id) : undefined),
    )
    .run();

  revalidatePath('/news', 'layout');
};

export const setReaction = async (id: string, reaction: NewsReaction) => {
  workspaceDb
    .update(newsItems)
    .set({ reaction: z.enum(newsReactions).parse(reaction) })
    .where(eq(newsItems.id, z.string().parse(id)))
    .run();

  revalidatePath('/news', 'layout');
};

export const toggleSaved = async (id: string) => {
  const itemId = z.string().parse(id);
  const row = workspaceDb
    .select({ savedAt: newsItems.savedAt })
    .from(newsItems)
    .where(eq(newsItems.id, itemId))
    .get();

  if (!row) return;

  workspaceDb
    .update(newsItems)
    .set({ savedAt: row.savedAt ? null : new Date().toISOString() })
    .where(eq(newsItems.id, itemId))
    .run();

  revalidatePath('/news', 'layout');
};
