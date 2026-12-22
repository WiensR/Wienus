import 'server-only';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { fetchFeed, type FeedItem } from '@/modules/core/rss';
import { fetchChannelPosts } from '@/modules/core/telegram';
import { newsFeeds, newsItems } from '../db/schema';
import type { NewsFeed } from '../types';

const TITLE_LENGTH = 120;
const TEXT_LENGTH = 1000;

const readFeed = async ({ kind, url }: NewsFeed): Promise<FeedItem[]> => {
  if (kind === 'rss') return fetchFeed(url);

  const posts = await fetchChannelPosts(url);
  return posts.map((post) => {
    const [title, ...rest] = post.text.split('\n');
    return { ...post, title, description: rest.join('\n').trim() };
  });
};

const saveItems = (feedId: string, items: FeedItem[]) => {
  const rows = items
    .filter((item) => item.title)
    .map((item) => ({
      id: crypto.randomUUID(),
      feedId,
      url: item.url,
      title: item.title.slice(0, TITLE_LENGTH),
      text: item.description.slice(0, TEXT_LENGTH),
      publishedAt: new Date(item.publishedAt).toISOString(),
    }));
  if (rows.length === 0) throw new Error('No items');

  workspaceDb.insert(newsItems).values(rows).onConflictDoNothing().run();
};

export const refreshFeed = async (feed: NewsFeed) => {
  let error: string | null = null;

  try {
    saveItems(feed.id, await readFeed(feed));
  } catch (err) {
    console.error(`Failed to refresh ${feed.url}:`, err);
    error = 'Не удалось прочитать';
  }

  workspaceDb
    .update(newsFeeds)
    .set({ error, checkedAt: new Date().toISOString() })
    .where(eq(newsFeeds.id, feed.id))
    .run();
};
