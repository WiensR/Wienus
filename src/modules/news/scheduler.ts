import 'server-only';
import { getFeeds } from './db/queries';
import { refreshFeed } from './pipeline/refreshFeed';

const MINUTE = 60 * 1000;
const REFRESH_EVERY = 3 * 60 * MINUTE;

const refreshDue = async () => {
  const due = getFeeds().filter(
    ({ checkedAt }) =>
      !checkedAt || Date.now() - Date.parse(checkedAt) >= REFRESH_EVERY,
  );

  for (const feed of due) await refreshFeed(feed);
};

export const startNewsScheduler = () => {
  setTimeout(refreshDue, MINUTE);
  setInterval(refreshDue, 10 * MINUTE);
};
