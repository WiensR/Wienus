import 'server-only';
import { and, asc, desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { marketSnapshots, marketWatch } from '../db/schema';

export const getWatches = () =>
  workspaceDb
    .select()
    .from(marketWatch)
    .orderBy(asc(marketWatch.createdAt))
    .all();

export const getSnapshots = (watchId: string) =>
  workspaceDb
    .select()
    .from(marketSnapshots)
    .where(eq(marketSnapshots.watchId, watchId))
    .orderBy(asc(marketSnapshots.day))
    .all();

export const hasSnapshot = (watchId: string, source: string, day: string) =>
  Boolean(
    workspaceDb
      .select({ id: marketSnapshots.id })
      .from(marketSnapshots)
      .where(
        and(
          eq(marketSnapshots.watchId, watchId),
          eq(marketSnapshots.source, source),
          eq(marketSnapshots.day, day),
        ),
      )
      .get(),
  );

export const getLatestSnapshotDay = () =>
  workspaceDb
    .select({ day: marketSnapshots.day })
    .from(marketSnapshots)
    .orderBy(desc(marketSnapshots.day))
    .limit(1)
    .get()?.day ?? null;
