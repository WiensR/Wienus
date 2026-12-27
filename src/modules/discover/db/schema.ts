import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const discoverTranslations = sqliteTable('discover_translations', {
  url: text('url').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull(),
});

// Статьи из «Обзора», сохранённые пользователем (видны в Библиотеке).
export const discoverSaved = sqliteTable('discover_saved', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  url: text('url').notNull().unique(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  thumbnail: text('thumbnail').notNull(),
  savedAt: text('saved_at').notNull(),
});
