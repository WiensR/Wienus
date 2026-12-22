import 'server-only';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { getJobSettings, saveJobSettings } from './db/queries';
import { jobSources, vacancies } from './db/schema';
import { collectChannel } from './pipeline/collectChannel';
import { scoreById } from './pipeline/scoreById';

const MINUTE = 60 * 1000;
const RUN_EVERY = 6 * 60 * MINUTE;

const collectAll = async (model: ModelRef) => {
  const sources = workspaceDb
    .select({ id: jobSources.id })
    .from(jobSources)
    .where(eq(jobSources.kind, 'telegram'))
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
  const { autoCollect, model, lastRunAt } = getJobSettings();
  if (!autoCollect || !model) return;
  if (lastRunAt && Date.now() - Date.parse(lastRunAt) < RUN_EVERY) return;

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

export const startJobsScheduler = () => {
  setTimeout(runIfDue, MINUTE);
  setInterval(runIfDue, 10 * MINUTE);
};
