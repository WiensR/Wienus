import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const glossaryTerms = sqliteTable('glossary_terms', {
  id: text('id').primaryKey(),
  term: text('term').notNull().unique(),
  definition: text('definition').notNull(),
  source: text('source'),
  createdAt: text('created_at').notNull(),
});

export type GlossaryTerm = typeof glossaryTerms.$inferSelect;
