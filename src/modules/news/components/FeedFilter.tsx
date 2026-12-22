import Link from 'next/link';
import { cn } from '@/lib/utils';
import { newsHref } from '../newsHref';
import type { NewsFeed, NewsView } from '../types';

type FeedFilterProps = {
  feeds: NewsFeed[];
  unread: Record<string, number>;
  activeId?: string;
  view: NewsView;
  query?: string;
};

const FeedFilter = ({
  feeds,
  unread,
  activeId,
  view,
  query,
}: FeedFilterProps) => {
  const total = Object.values(unread).reduce((sum, count) => sum + count, 0);

  const links = [
    { id: undefined, title: 'Все', count: total },
    ...feeds.map(({ id, title }) => ({ id, title, count: unread[id] ?? 0 })),
  ];

  return (
    <nav className="mb-4 flex flex-wrap gap-2">
      {links.map(({ id, title, count }) => (
        <Link
          key={id ?? 'all'}
          href={newsHref({ feedId: id, view, query })}
          aria-current={id === activeId ? 'page' : undefined}
          className={cn(
            'rounded-full border px-3 py-1 text-sm',
            id === activeId
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
          )}
        >
          {title}
          {count > 0 && ` ${count}`}
        </Link>
      ))}
    </nav>
  );
};

export default FeedFilter;
