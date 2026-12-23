import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { researchReports } from './schema';

export const getReports = () =>
  workspaceDb
    .select()
    .from(researchReports)
    .orderBy(desc(researchReports.createdAt))
    .all();

export const getReport = (id: string) =>
  workspaceDb
    .select()
    .from(researchReports)
    .where(eq(researchReports.id, id))
    .get() ?? null;
