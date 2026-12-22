import path from 'node:path';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { workspaceDb } from './db';

const DATA_DIR = process.env.DATA_DIR || process.cwd();

export const bootWorkspace = () => {
  migrate(workspaceDb, {
    migrationsFolder: path.join(DATA_DIR, 'drizzle-workspace'),
  });

  console.log('Workspace database is ready');
};
