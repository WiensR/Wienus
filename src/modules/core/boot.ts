import path from 'node:path';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { workspaceDb } from './db';
import { startJobsScheduler } from '@/modules/jobs/scheduler';
import { startNewsScheduler } from '@/modules/news/scheduler';

const DATA_DIR = process.env.DATA_DIR || process.cwd();

export const bootWorkspace = () => {
  migrate(workspaceDb, {
    migrationsFolder: path.join(DATA_DIR, 'drizzle-workspace'),
  });

  startJobsScheduler();

  startNewsScheduler();

  console.log('Workspace database is ready');
};
