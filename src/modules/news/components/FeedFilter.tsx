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
    <nav
      className="flex flex-wrap items-center gap-2"
      aria-label="Подписки"
      role="group"
    >
      {links.map(({ id, title, count }) => {
        const active = id === activeId;
        return (
          <Link
            key={id ?? 'all'}
            href={newsHref({ feedId: id, view, query })}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors duration-100',
              active
                ? 'border-brand bg-brand text-white dark:border-brand dark:text-dark-primary'
                : 'border-light-200 bg-light-secondary text-black/60 hover:border-brand hover:text-black dark:border-dark-200 dark:bg-dark-secondary dark:text-white/60 dark:hover:border-brand-hover dark:hover:text-white',
            )}
          >
            {title}
            {count > 0 && (
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  active ? 'opacity-80' : 'text-accent',
                )}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};

export default FeedFilter;
