import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import { getDigestCandidates, getJobSettings } from '../db/queries';
import { jobDigests } from '../db/schema';
import type { JobDigestItem } from '../types';

const DAY = 24 * 60 * 60 * 1000;

export const buildJobDigest = (): number => {
  const { lastDigestAt } = getJobSettings();
  const since = lastDigestAt ?? new Date(Date.now() - DAY).toISOString();
  const rows = getDigestCandidates(since);

  if (rows.length === 0) return 0;

  const items: JobDigestItem[] = rows.map((row) => ({
    ...row,
    match: row.match ?? 0,
  }));

  workspaceDb
    .insert(jobDigests)
    .values({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      items,
    })
    .run();

  return items.length;
};
