import 'server-only';
import { and, count, isNull, lte, ne } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { newsItems } from '@/modules/news/db/schema';
import { vacancyState } from '@/modules/jobs/db/schema';

export type NavCounts = {
  newsUnread: number;
  jobsActive: number;
  jobsDue: number;
};

const countOf = (rows: { total: number }[]) => rows[0]?.total ?? 0;

export const getNavCounts = (): NavCounts => {
  const today = new Date().toISOString().slice(0, 10);

  const newsUnread = countOf(
    workspaceDb
      .select({ total: count() })
      .from(newsItems)
      .where(isNull(newsItems.readAt))
      .all(),
  );

  const jobsActive = countOf(
    workspaceDb
      .select({ total: count() })
      .from(vacancyState)
      .where(ne(vacancyState.stage, 'none'))
      .all(),
  );

  const jobsDue = countOf(
    workspaceDb
      .select({ total: count() })
      .from(vacancyState)
      .where(
        and(
          ne(vacancyState.stage, 'none'),
          lte(vacancyState.nextStepAt, today),
        ),
      )
      .all(),
  );

  return { newsUnread, jobsActive, jobsDue };
};
