import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const discoverTranslations = sqliteTable('discover_translations', {
  url: text('url').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull(),
});
