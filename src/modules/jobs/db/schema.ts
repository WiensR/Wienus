import {
  currencies,
  sourceKinds,
  jobStages,
  type JobDigestItem,
  type MatchDetails,
  type WorkFormat,
  type CompanySource,
} from '../types';
import {
  blob,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import type { ModelRef } from '@/modules/core/llm';

export const vacancies = sqliteTable(
  'vacancies',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    company: text('company').notNull(),
    url: text('url').unique(),
    description: text('description'),
    salaryFrom: integer('salary_from'),
    salaryTo: integer('salary_to'),
    currency: text('currency', { enum: currencies }).notNull().default('RUB'),
    match: integer('match'),
    matchDetails: text('match_details', { mode: 'json' }).$type<MatchDetails>(),
    embedding: blob('embedding'),
    trust: integer('trust'),
    source: text('source').notNull(),
    publishedAt: text('published_at').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('vacancies_published_at_idx').on(table.publishedAt)],
);

export const vacancyState = sqliteTable('vacancy_state', {
  vacancyId: text('vacancy_id')
    .primaryKey()
    .references(() => vacancies.id, { onDelete: 'cascade' }),
  readAt: text('read_at'),
  reaction: text('reaction', { enum: ['none', 'like', 'not_fit'] })
    .notNull()
    .default('none'),
  stage: text('stage', { enum: jobStages }).notNull().default('none'),
  stageAt: text('stage_at'),
  nextStepAt: text('next_step_at'),
  updatedAt: text('updated_at').notNull(),
});

export const jobProfile = sqliteTable('job_profile', {
  id: integer('id').primaryKey(),
  resume: text('resume').notNull(),
  skills: text('skills', { mode: 'json' }).$type<string[]>().notNull(),
  salaryFrom: integer('salary_from'),
  formats: text('formats', { mode: 'json' }).$type<WorkFormat[]>().notNull(),
  notes: text('notes').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const jobSources = sqliteTable('job_sources', {
  id: text('id').primaryKey(),
  kind: text('kind', { enum: sourceKinds }).notNull(),
  title: text('title').notNull(),
  url: text('url').notNull().unique(),
  checkedAt: text('checked_at'),
  createdAt: text('created_at').notNull(),
  lastPostId: integer('last_post_id').notNull().default(0),
});

export const jobSettings = sqliteTable('job_settings', {
  id: integer('id').primaryKey(),
  autoCollect: integer('auto_collect', { mode: 'boolean' })
    .notNull()
    .default(false),
  model: text('model', { mode: 'json' }).$type<ModelRef>(),
  lastRunAt: text('last_run_at'),
  lastRunInfo: text('last_run_info'),
  lastDigestAt: text('last_digest_at'),
});

export const jobSeen = sqliteTable('job_seen', {
  url: text('url').primaryKey(),
  seenAt: text('seen_at').notNull(),
});

export const jobDigests = sqliteTable('job_digests', {
  id: text('id').primaryKey(),
  createdAt: text('created_at').notNull(),
  items: text('items', { mode: 'json' }).$type<JobDigestItem[]>().notNull(),
});

export const marketWatch = sqliteTable(
  'market_watch',
  {
    id: text('id').primaryKey(),
    label: text('label').notNull(),
    keyword: text('keyword').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [uniqueIndex('market_watch_keyword_idx').on(table.keyword)],
);

export const marketSnapshots = sqliteTable(
  'market_snapshots',
  {
    id: text('id').primaryKey(),
    watchId: text('watch_id')
      .notNull()
      .references(() => marketWatch.id, { onDelete: 'cascade' }),
    source: text('source').notNull(),
    total: integer('total').notNull(),
    day: text('day').notNull(),
  },
  (table) => [
    uniqueIndex('market_snapshots_unique_idx').on(
      table.watchId,
      table.source,
      table.day,
    ),
  ],
);

export const vacancyEvents = sqliteTable(
  'vacancy_events',
  {
    id: text('id').primaryKey(),
    vacancyId: text('vacancy_id')
      .notNull()
      .references(() => vacancies.id, { onDelete: 'cascade' }),
    stage: text('stage', { enum: jobStages }).notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('vacancy_events_vacancy_idx').on(table.vacancyId)],
);

export const companies = sqliteTable('companies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  summary: text('summary').notNull(),
  sources: text('sources', { mode: 'json' }).$type<CompanySource[]>().notNull(),
  fetchedAt: text('fetched_at').notNull(),
});

export const companyLeads = sqliteTable('company_leads', {
  id: text('id').primaryKey(),
  domain: text('domain').notNull().unique(),
  url: text('url').notNull(),
  title: text('title').notNull(),
  snippet: text('snippet').notNull().default(''),
  query: text('query'),
  fit: integer('fit'),
  fitNote: text('fit_note'),
  createdAt: text('created_at').notNull(),
});
