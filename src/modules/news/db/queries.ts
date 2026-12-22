import 'server-only';
import { asc, desc, eq, getTableColumns } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { NewsFeed, NewsItem } from '../types';
import { newsFeeds, newsItems } from './schema';

const PAGE_SIZE = 100;

export const getFeeds = (): NewsFeed[] =>
  workspaceDb.select().from(newsFeeds).orderBy(asc(newsFeeds.title)).all();

export const getNews = (feedId?: string): NewsItem[] =>
  workspaceDb
    .select({ ...getTableColumns(newsItems), feedTitle: newsFeeds.title })
    .from(newsItems)
    .innerJoin(newsFeeds, eq(newsFeeds.id, newsItems.feedId))
    .where(feedId ? eq(newsItems.feedId, feedId) : undefined)
    .orderBy(desc(newsItems.publishedAt))
    .limit(PAGE_SIZE)
    .all();
