import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { NewsFeed } from '../types';

type FeedFilterProps = {
  feeds: NewsFeed[];
  activeId?: string;
};

const FeedFilter = ({ feeds, activeId }: FeedFilterProps) => {
  const links = [
    { href: '/news', title: 'Все', isActive: !activeId },
    ...feeds.map((feed) => ({
      href: `/news?feed=${feed.id}`,
      title: feed.title,
      isActive: feed.id === activeId,
    })),
  ];

  return (
    <nav className="mb-6 flex flex-wrap gap-2">
      {links.map(({ href, title, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? 'page' : undefined}
          className={cn(
            'rounded-full border px-3 py-1 text-sm',
            isActive
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
          )}
        >
          {title}
        </Link>
      ))}
    </nav>
  );
};

export default FeedFilter;
