import 'server-only';
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gte,
  isNotNull,
  isNull,
  like,
  or,
  sql,
} from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type {
  NewsFeed,
  NewsItem,
  NewsView,
  NewsDigest,
  NewsSettings,
} from '../types';
import { newsDigests, newsFeeds, newsItems, newsSettings } from './schema';
import { ModelRef } from '@/modules/core/llm';

const PAGE_SIZE = 100;

export const getFeeds = (): NewsFeed[] =>
  workspaceDb.select().from(newsFeeds).orderBy(asc(newsFeeds.title)).all();

const newsColumns = {
  id: newsItems.id,
  feedId: newsItems.feedId,
  title: newsItems.title,
  url: newsItems.url,
  text: newsItems.text,
  imageUrl: newsItems.imageUrl,
  publishedAt: newsItems.publishedAt,
  readAt: newsItems.readAt,
  reaction: newsItems.reaction,
  savedAt: newsItems.savedAt,
  rank: newsItems.rank,
};

export const getNews = (
  feedId?: string,
  view: NewsView = 'unread',
  query = '',
): NewsItem[] => {
  const needle = query.replace(/[%_]/g, '').trim();

  return workspaceDb
    .select({ ...newsColumns, feedTitle: newsFeeds.title })
    .from(newsItems)
    .innerJoin(newsFeeds, eq(newsFeeds.id, newsItems.feedId))
    .where(
      and(
        feedId ? eq(newsItems.feedId, feedId) : undefined,
        view === 'unread' ? isNull(newsItems.readAt) : undefined,
        view === 'liked' ? eq(newsItems.reaction, 'like') : undefined,
        view === 'saved' ? isNotNull(newsItems.savedAt) : undefined,
        view === 'ranked' ? isNotNull(newsItems.rank) : undefined,
        needle
          ? or(
              like(newsItems.title, `%${needle}%`),
              like(newsItems.text, `%${needle}%`),
            )
          : undefined,
      ),
    )
    .orderBy(
      ...(view === 'ranked'
        ? [desc(newsItems.rank), desc(newsItems.publishedAt)]
        : [desc(newsItems.publishedAt)]),
    )
    .limit(PAGE_SIZE)
    .all();
};

export const getUnreadCounts = (): Record<string, number> => {
  const rows = workspaceDb
    .select({ feedId: newsItems.feedId, count: count() })
    .from(newsItems)
    .where(isNull(newsItems.readAt))
    .groupBy(newsItems.feedId)
    .all();

  return Object.fromEntries(rows.map((row) => [row.feedId, row.count]));
};

export const getDigestCandidates = (since: string, limit: number) =>
  workspaceDb
    .select({ ...newsColumns, feedTitle: newsFeeds.title })
    .from(newsItems)
    .innerJoin(newsFeeds, eq(newsFeeds.id, newsItems.feedId))
    .where(gte(newsItems.publishedAt, since))
    .orderBy(desc(newsItems.publishedAt))
    .limit(limit)
    .all();

export const getLatestDigest = (): NewsDigest | null =>
  workspaceDb
    .select()
    .from(newsDigests)
    .orderBy(desc(newsDigests.createdAt))
    .limit(1)
    .get() ?? null;

export const getNewsSettings = (): NewsSettings => {
  const row = workspaceDb.select().from(newsSettings).get();

  return {
    digestModel: row?.digestModel
      ? (JSON.parse(row.digestModel) as ModelRef)
      : null,
    lastDigestAt: row?.lastDigestAt ?? null,
    embedModel: row?.embedModel
      ? (JSON.parse(row.embedModel) as ModelRef)
      : null,
  };
};

export const saveNewsSettings = (values: {
  digestModel?: string | null;
  lastDigestAt?: string | null;
  embedModel?: string | null;
}) =>
  workspaceDb
    .insert(newsSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: newsSettings.id, set: values })
    .run();
