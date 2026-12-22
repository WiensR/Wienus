import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import { marketSnapshots } from '../db/schema';
import { getWatches, hasSnapshot } from './queries';
import { marketSources } from './sources';

export const snapshotWatch = async (watchId: string, keyword: string) => {
  const day = new Date().toISOString().slice(0, 10);
  let saved = 0;

  for (const source of marketSources) {
    if (hasSnapshot(watchId, source.id, day)) continue;

    try {
      const total = await source.fetchCount(keyword);
      if (total === null) continue;

      workspaceDb
        .insert(marketSnapshots)
        .values({
          id: crypto.randomUUID(),
          watchId,
          source: source.id,
          total,
          day,
        })
        .onConflictDoNothing()
        .run();

      saved += 1;
    } catch (err) {
      console.warn(`Market snapshot failed: ${source.id} «${keyword}»:`, err);
    }
  }

  return saved;
};

export const snapshotMarket = async () => {
  let saved = 0;

  for (const watch of getWatches()) {
    saved += await snapshotWatch(watch.id, watch.keyword);
  }

  return saved;
};
