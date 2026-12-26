import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export type ResearchSource = {
  title: string;
  url: string;
};

export const researchModes = ['balanced', 'quality'] as const;
export type ResearchMode = (typeof researchModes)[number];

export const researchReports = sqliteTable('research_reports', {
  id: text('id').primaryKey(),
  question: text('question').notNull(),
  mode: text('mode', { enum: researchModes }).notNull().default('quality'),
  status: text('status', { enum: ['running', 'done', 'error'] }).notNull(),
  report: text('report').notNull().default(''),
  sources: text('sources', { mode: 'json' })
    .$type<ResearchSource[]>()
    .notNull(),
  terms: text('terms', { mode: 'json' })
    .$type<string[]>()
    .notNull()
    .default([]),
  error: text('error'),
  createdAt: text('created_at').notNull(),
});
