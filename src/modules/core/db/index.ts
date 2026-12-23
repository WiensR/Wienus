import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as jobsSchema from '@/modules/jobs/db/schema';
import * as newsSchema from '@/modules/news/db/schema';
import * as researchSchema from '@/modules/research/db/schema';

const DATA_DIR = process.env.DATA_DIR || process.cwd();

const sqlite = new Database(path.join(DATA_DIR, 'data', 'workspace.sqlite'));
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const workspaceDb = drizzle(sqlite, {
  schema: { ...jobsSchema, ...newsSchema, ...researchSchema },
});
