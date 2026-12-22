import 'server-only';
import { getFeeds } from './db/queries';
import { refreshFeed } from './pipeline/refreshFeed';
import { buildDigest } from './pipeline/buildDigest';
import { getNewsSettings, saveNewsSettings } from './db/queries';
import { getModelSettings } from '@/modules/core/modelSettings';

const g = globalThis as { __newsSchedulerStarted?: boolean };

const MINUTE = 60 * 1000;
const REFRESH_EVERY = 3 * 60 * MINUTE;

const refreshDue = async () => {
  const due = getFeeds().filter(
    ({ checkedAt }) =>
      !checkedAt || Date.now() - Date.parse(checkedAt) >= REFRESH_EVERY,
  );

  for (const feed of due) await refreshFeed(feed);
};

const DAY = 24 * 60 * MINUTE;

const digestDue = async () => {
  const { digestModel, lastDigestAt } = getNewsSettings();
  const model = digestModel ?? getModelSettings().chatModel;
  if (!model) return;

  const result = await buildDigest(model);
  if (!result.ok) console.warn('Daily digest skipped:', result.error);

  saveNewsSettings({ lastDigestAt: new Date().toISOString() });
};

export const startNewsScheduler = () => {
  if (g.__newsSchedulerStarted) return;
  g.__newsSchedulerStarted = true;

  setTimeout(() => {
    void refreshDue();
    void digestDue();
  }, MINUTE);

  setInterval(() => {
    void refreshDue();
    void digestDue();
  }, 10 * MINUTE);
};
