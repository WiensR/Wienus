import 'server-only';
import { eq, sql } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { fetchFeed, type FeedItem } from '@/modules/core/rss';
import { searchNews } from '@/modules/core/searchNews';
import { fetchChannelPosts } from '@/modules/core/telegram';
import { newsFeeds, newsItems } from '../db/schema';
import type { NewsFeed } from '../types';
import { getNewsSettings } from '../db/queries';
import { embedNews } from './embedNews';

const TITLE_LENGTH = 120;
const TEXT_LENGTH = 1000;

const readFeed = async (feed: NewsFeed): Promise<FeedItem[]> => {
  if (feed.kind === 'topic') return searchNews(feed.title);
  if (feed.kind === 'rss') return fetchFeed(feed.url);

  const posts = await fetchChannelPosts(feed.url);
  return posts.map((post) => {
    const [title, ...rest] = post.text.split('\n');
    return { ...post, title, description: rest.join('\n').trim() };
  });
};

const saveItems = (feed: NewsFeed, items: FeedItem[]) => {
  const rows = items
    .filter((item) => item.title)
    .map((item) => ({
      id: crypto.randomUUID(),
      feedId: feed.id,
      url: item.url,
      title: item.title.slice(0, TITLE_LENGTH),
      text: item.description.slice(0, TEXT_LENGTH),
      publishedAt: new Date(item.publishedAt).toISOString(),
      imageUrl: item.imageUrl ?? null,
    }));

  if (rows.length === 0) return;

  workspaceDb
    .insert(newsItems)
    .values(rows)
    .onConflictDoUpdate({
      target: newsItems.url,
      set: { imageUrl: sql`excluded.image_url` },
    })
    .run();
};

export const refreshFeed = async (feed: NewsFeed) => {
  let error: string | null = null;

  try {
    saveItems(feed, await readFeed(feed));
  } catch (err) {
    console.error(`Failed to refresh ${feed.url}:`, err);
    error = 'Не удалось прочитать';
  }

  workspaceDb
    .update(newsFeeds)
    .set({ error, checkedAt: new Date().toISOString() })
    .where(eq(newsFeeds.id, feed.id))
    .run();

  const { embedModel } = getNewsSettings();

  if (embedModel) {
    try {
      await embedNews(embedModel);
    } catch (err) {
      console.warn('Failed to embed news:', err);
    }
  }
};
