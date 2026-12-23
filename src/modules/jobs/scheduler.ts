import 'server-only';
import { and, isNotNull, isNull, ne } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { getJobSettings, saveJobSettings } from './db/queries';
import { jobSources, vacancies } from './db/schema';
import { collectChannel } from './pipeline/collectChannel';
import { scoreById } from './pipeline/scoreById';
import { buildJobDigest } from './pipeline/buildJobDigest';
import { getLatestSnapshotDay } from './market/queries';
import { snapshotMarket } from './market/snapshot';
import { getModelSettings } from '@/modules/core/modelSettings';
import { notifyJobs } from './notifyDue';
import { pollCommands } from '@/modules/core/notify/commands';

const g = globalThis as { __jobsSchedulerStarted?: boolean };

const MINUTE = 60 * 1000;
const RUN_EVERY = 6 * 60 * MINUTE;

const collectAll = async (model: ModelRef) => {
  const sources = workspaceDb
    .select({ id: jobSources.id })
    .from(jobSources)
    .where(ne(jobSources.kind, 'manual'))
    .all();
  const errors: string[] = [];
  let added = 0;

  for (const { id } of sources) {
    const result = await collectChannel(id, model);
    if (result.ok) added += result.added;
    else errors.push(result.error);
  }

  const unscored = workspaceDb
    .select({ id: vacancies.id })
    .from(vacancies)
    .where(and(isNull(vacancies.match), isNotNull(vacancies.description)))
    .all();

  for (const { id } of unscored) {
    const result = await scoreById(id, model);
    if (!result.ok) {
      errors.push(result.error);
      break;
    }
  }

  return [`новых вакансий: ${added}`, ...errors].join('. ');
};

const runIfDue = async () => {
  const settings = getJobSettings();
  const model = settings.model ?? getModelSettings().chatModel;
  if (!settings.autoCollect || !model) return;

  saveJobSettings({
    lastRunAt: new Date().toISOString(),
    lastRunInfo: 'идёт сбор',
  });

  try {
    saveJobSettings({ lastRunInfo: await collectAll(model) });
  } catch (err) {
    console.error('Scheduled collection failed:', err);
    saveJobSettings({ lastRunInfo: 'сбор прервался, подробности в терминале' });
  }
};

const DAY = 24 * 60 * MINUTE;

const digestDue = () => {
  const { lastDigestAt } = getJobSettings();
  if (lastDigestAt && Date.now() - Date.parse(lastDigestAt) < DAY) return;

  const count = buildJobDigest();
  saveJobSettings({ lastDigestAt: new Date().toISOString() });
  if (count > 0) console.log(`Job digest: ${count} вакансий`);
};

const marketDue = async () => {
  const today = new Date().toISOString().slice(0, 10);
  if (getLatestSnapshotDay() === today) return;

  try {
    const saved = await snapshotMarket();
    if (saved > 0) console.log(`Market snapshots: ${saved}`);
  } catch (err) {
    console.error('Market snapshot failed:', err);
  }
};

export const startJobsScheduler = () => {
  if (g.__jobsSchedulerStarted) return;
  g.__jobsSchedulerStarted = true;

  setTimeout(() => {
    void runIfDue();
    digestDue();
    void marketDue();
    void notifyJobs();
  }, MINUTE);

  setInterval(() => {
    void runIfDue();
    digestDue();
    void marketDue();
    void notifyJobs();
  }, 10 * MINUTE);

  setInterval(() => {
    void pollCommands();
  }, 15 * 1000);
};
