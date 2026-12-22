import 'server-only';
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  isNotNull,
  isNull,
} from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { NewsFeed, NewsItem, NewsView } from '../types';
import { newsFeeds, newsItems } from './schema';

const PAGE_SIZE = 100;

export const getFeeds = (): NewsFeed[] =>
  workspaceDb.select().from(newsFeeds).orderBy(asc(newsFeeds.title)).all();

export const getNews = (
  feedId?: string,
  view: NewsView = 'unread',
): NewsItem[] =>
  workspaceDb
    .select({ ...getTableColumns(newsItems), feedTitle: newsFeeds.title })
    .from(newsItems)
    .innerJoin(newsFeeds, eq(newsFeeds.id, newsItems.feedId))
    .where(
      and(
        feedId ? eq(newsItems.feedId, feedId) : undefined,
        view === 'unread' ? isNull(newsItems.readAt) : undefined,
        view === 'liked' ? eq(newsItems.reaction, 'like') : undefined,
        view === 'saved' ? isNotNull(newsItems.savedAt) : undefined,
      ),
    )
    .orderBy(desc(newsItems.publishedAt))
    .limit(PAGE_SIZE)
    .all();

export const getUnreadCounts = (): Record<string, number> => {
  const rows = workspaceDb
    .select({ feedId: newsItems.feedId, count: count() })
    .from(newsItems)
    .where(isNull(newsItems.readAt))
    .groupBy(newsItems.feedId)
    .all();

  return Object.fromEntries(rows.map((row) => [row.feedId, row.count]));
};
