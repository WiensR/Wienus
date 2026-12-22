import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { JobSource, Profile, Vacancy, VacancyState } from '../types';
import {
  jobProfile,
  jobSettings,
  jobSources,
  vacancies,
  vacancyState,
} from './schema';
import { calcTrust } from '../pipeline/calcTrust';

export const getJobs = () => {
  const rows = workspaceDb
    .select()
    .from(vacancies)
    .leftJoin(vacancyState, eq(vacancyState.vacancyId, vacancies.id))
    .orderBy(desc(vacancies.publishedAt), desc(vacancies.createdAt))
    .all();

  const list: Vacancy[] = rows.map((row) => ({
    ...row.vacancies,
    ...calcTrust(row.vacancies),
  }));
  const states: Record<string, VacancyState> = {};

  rows.forEach((row) => {
    if (!row.vacancy_state) return;

    states[row.vacancies.id] = {
      isRead: row.vacancy_state.readAt !== null,
      reaction: row.vacancy_state.reaction,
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
  };

export const saveJobSettings = (
  values: Partial<Omit<typeof jobSettings.$inferInsert, 'id'>>,
) =>
  workspaceDb
    .insert(jobSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: jobSettings.id, set: values })
    .run();
