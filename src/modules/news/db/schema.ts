import {
  blob,
  index,
  sqliteTable,
  text,
  integer,
} from 'drizzle-orm/sqlite-core';
import { feedKinds, newsReactions, type DigestItem } from '../types';

export const newsFeeds = sqliteTable('news_feeds', {
  id: text('id').primaryKey(),
  kind: text('kind', { enum: feedKinds }).notNull(),
  title: text('title').notNull(),
  url: text('url').notNull().unique(),
  error: text('error'),
  checkedAt: text('checked_at'),
  createdAt: text('created_at').notNull(),
});

export const newsItems = sqliteTable(
  'news_items',
  {
    id: text('id').primaryKey(),
    feedId: text('feed_id')
      .notNull()
      .references(() => newsFeeds.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    url: text('url').notNull().unique(),
    text: text('text').notNull(),
    imageUrl: text('image_url'),
    embedding: blob('embedding'),
    rank: integer('rank'),
    publishedAt: text('published_at').notNull(),
    readAt: text('read_at'),
    reaction: text('reaction', { enum: newsReactions })
      .notNull()
      .default('none'),
    savedAt: text('saved_at'),
  },
  (table) => [index('news_items_published_at_idx').on(table.publishedAt)],
);

export const newsDigests = sqliteTable('news_digests', {
  id: text('id').primaryKey(),
  createdAt: text('created_at').notNull(),
  items: text('items', { mode: 'json' }).$type<DigestItem[]>().notNull(),
});

export const newsSettings = sqliteTable('news_settings', {
  id: integer('id').primaryKey(),
  digestModel: text('digest_model'),
  lastDigestAt: text('last_digest_at'),
  embedModel: text('embed_model'),
});
