import 'server-only';
import { inArray } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { fetchPageText } from '@/modules/core/fetchPage';
import { fetchFeed } from '@/modules/core/rss';
import { jobSeen } from '../../db/schema';
import type { Adapter } from './types';

const PAUSE = 1000;
const TAIL = /\n(Смотреть ещё вакансии|Похожие вакансии)[\s\S]*$/;

const loadPage = async (url: string) => {
  await new Promise((resolve) => setTimeout(resolve, PAUSE));
  const text = await fetchPageText(url);
  return text?.replace(TAIL, '') ?? null;
};

export const rssAdapter: Adapter = async (source) => {
  const items = await fetchFeed(source.url);
  const seen = workspaceDb
    .select()
    .from(jobSeen)
    .where(
      inArray(
        jobSeen.url,
        items.map((item) => item.url),
      ),
    )
    .all()
    .map((row) => row.url);

  return items
    .filter((item) => !seen.includes(item.url))
    .map((item) => ({
      url: item.url,
      preview: `${item.title}\n${item.description}`,
      publishedAt: item.publishedAt,
      source: new URL(item.url).hostname,
      loadText: () => loadPage(item.url),
      markDone: () => {
        workspaceDb
          .insert(jobSeen)
          .values({ url: item.url, seenAt: new Date().toISOString() })
          .onConflictDoNothing()
          .run();
      },
    }));
};
