import 'server-only';
import { asc, and, desc, eq, gte } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type {
  JobSource,
  Profile,
  Vacancy,
  VacancyState,
  JobDigest,
  VacancyEvent,
} from '../types';
import {
  jobProfile,
  jobSettings,
  jobSources,
  vacancies,
  vacancyState,
  jobDigests,
  vacancyEvents,
} from './schema';
import { calcTrust } from '../pipeline/calcTrust';

export const getJobs = () => {
  const rows = workspaceDb
    .select({
      id: vacancies.id,
      title: vacancies.title,
      company: vacancies.company,
      url: vacancies.url,
      description: vacancies.description,
      salaryFrom: vacancies.salaryFrom,
      salaryTo: vacancies.salaryTo,
      currency: vacancies.currency,
      match: vacancies.match,
      matchDetails: vacancies.matchDetails,
      trust: vacancies.trust,
      source: vacancies.source,
      publishedAt: vacancies.publishedAt,
      createdAt: vacancies.createdAt,
      state: vacancyState,
    })
    .from(vacancies)
    .leftJoin(vacancyState, eq(vacancyState.vacancyId, vacancies.id))
    .orderBy(desc(vacancies.publishedAt), desc(vacancies.createdAt))
    .all();

  const list: Vacancy[] = rows.map(({ state: _state, ...vacancy }) => ({
    ...vacancy,
    ...calcTrust(vacancy),
  }));
  const states: Record<string, VacancyState> = {};

  rows.forEach((row) => {
    if (!row.state) return;

    states[row.id] = {
      isRead: row.state.readAt !== null,
      reaction: row.state.reaction,
      stage: row.state.stage,
      nextStepAt: row.state.nextStepAt,
    };
  });

  return { vacancies: list, states };
};

const emptyProfile: Profile = {
  resume: '',
  skills: [],
  salaryFrom: null,
  formats: [],
  notes: '',
};

export const getProfile = (): Profile =>
  workspaceDb.select().from(jobProfile).get() ?? emptyProfile;

const CHECK_EVERY = 7 * 24 * 60 * 60 * 1000;

export const getSources = (): JobSource[] =>
  workspaceDb
    .select()
    .from(jobSources)
    .orderBy(desc(jobSources.createdAt))
    .all()
    .map((source) => ({
      ...source,
      isDue:
        source.kind === 'manual' &&
        (source.checkedAt === null ||
          Date.now() - Date.parse(source.checkedAt) >= CHECK_EVERY),
    }));

export const getJobSettings = () =>
  workspaceDb.select().from(jobSettings).get() ?? {
    autoCollect: false,
    model: null,
    lastRunAt: null,
    lastRunInfo: null,
    lastDigestAt: null,
  };

export const saveJobSettings = (
  values: Partial<Omit<typeof jobSettings.$inferInsert, 'id'>>,
) =>
  workspaceDb
    .insert(jobSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: jobSettings.id, set: values })
    .run();

export const DIGEST_THRESHOLD = 40;

export const getDigestCandidates = (since: string) =>
  workspaceDb
    .select({
      vacancyId: vacancies.id,
      title: vacancies.title,
      company: vacancies.company,
      match: vacancies.match,
      url: vacancies.url,
    })
    .from(vacancies)
    .where(
      and(
        gte(vacancies.createdAt, since),
        gte(vacancies.match, DIGEST_THRESHOLD),
      ),
    )
    .orderBy(desc(vacancies.match))
    .limit(10)
    .all();

export const getLatestJobDigest = (): JobDigest | null =>
  workspaceDb
    .select()
    .from(jobDigests)
    .orderBy(desc(jobDigests.createdAt))
    .limit(1)
    .get() ?? null;

export const getEvents = () => {
  const rows = workspaceDb
    .select()
    .from(vacancyEvents)
    .orderBy(asc(vacancyEvents.createdAt))
    .all();

  const byVacancy: Record<string, VacancyEvent[]> = {};

  for (const row of rows) {
    (byVacancy[row.vacancyId] ??= []).push({
      id: row.id,
      stage: row.stage,
      createdAt: row.createdAt,
    });
  }

  return byVacancy;
};
