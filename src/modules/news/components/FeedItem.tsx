import { getFreshness } from '@/modules/core/freshness';
import { deleteFeed } from '../actions';
import type { NewsFeed } from '../types';

type FeedItemProps = {
  feed: NewsFeed;
};

const FeedItem = ({ feed }: FeedItemProps) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-light-200 p-4 text-sm dark:border-dark-200">
    <a
      href={feed.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mr-auto font-medium text-black hover:underline dark:text-white"
    >
      {feed.title}
    </a>

    {feed.error && (
      <span className="text-xs text-red-700 dark:text-red-400">
        {feed.error}
      </span>
    )}
    {feed.checkedAt && (
      <span className="text-xs text-black/50 dark:text-white/50">
        Проверено: {getFreshness(feed.checkedAt).label.toLowerCase()}
      </span>
    )}

    <form action={deleteFeed.bind(null, feed.id)}>
      <button
        type="submit"
        className="text-black/60 hover:underline dark:text-white/60"
      >
        Удалить
      </button>
    </form>
  </li>
);

export default FeedItem;
