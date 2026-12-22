import 'server-only';
import { and, count, eq, gte, like, sql } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { vacancies, vacancyState } from './schema';

const titleFilter = (q?: string) =>
  q ? like(vacancies.title, `%${q.replace(/[%_]/g, '')}%`) : undefined;

export const getDailyCounts = (since: string, q?: string) =>
  workspaceDb
    .select({
      day: sql<string>`substr(${vacancies.publishedAt}, 1, 10)`.as('day'),
      total: count(),
    })
    .from(vacancies)
    .where(and(gte(vacancies.publishedAt, since), titleFilter(q)))
    .groupBy(sql`substr(${vacancies.publishedAt}, 1, 10)`)
    .orderBy(sql`substr(${vacancies.publishedAt}, 1, 10)`)
    .all();

export const getSourceCounts = (q?: string) =>
  workspaceDb
    .select({ source: vacancies.source, total: count() })
    .from(vacancies)
    .where(titleFilter(q))
    .groupBy(vacancies.source)
    .orderBy(sql`count(*) desc`)
    .all();

export const getStageCounts = (q?: string) =>
  workspaceDb
    .select({
      stage: sql<string>`coalesce(${vacancyState.stage}, 'none')`.as('stage'),
      total: count(),
    })
    .from(vacancies)
    .leftJoin(vacancyState, eq(vacancyState.vacancyId, vacancies.id))
    .where(titleFilter(q))
    .groupBy(sql`coalesce(${vacancyState.stage}, 'none')`)
    .all();

export const getMatchValues = (q?: string) =>
  workspaceDb
    .select({ match: vacancies.match })
    .from(vacancies)
    .where(titleFilter(q))
    .all();

export const getSalaryValues = (q?: string) =>
  workspaceDb
    .select({
      salaryFrom: vacancies.salaryFrom,
      salaryTo: vacancies.salaryTo,
      currency: vacancies.currency,
    })
    .from(vacancies)
    .where(titleFilter(q))
    .all();
