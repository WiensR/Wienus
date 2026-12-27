import Link from 'next/link';
import { getFreshness } from '@/modules/core/freshness';
import { Globe2 } from 'lucide-react';
import type { NewsItem } from '../types';
import NewsLink from './NewsLink';
import NewsThumbnail from './NewsThumbnail';
import ReactionBar from './ReactionBar';

const researchHref = (item: NewsItem) => {
  const prompt = `Разбери подробнее эту статью и расскажи главное: ${item.url}`;
  return `/?q=${encodeURIComponent(prompt)}`;
};

type NewsCardProps = {
  item: NewsItem;
};

const NewsCard = ({ item }: NewsCardProps) => {
  const unread = !item.readAt;

  return (
    <li className="rounded-xl border border-light-200 bg-light-secondary p-4 transition-colors duration-100 hover:border-brand/60 dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand-hover/60">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {unread ? (
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-accent"
                aria-label="Непрочитано"
              />
            ) : (
              <span className="h-2 w-2 shrink-0" />
            )}
            <Globe2
              size={13}
              strokeWidth={1.5}
              className="shrink-0 text-black/40 dark:text-white/40"
            />
            <span className="truncate text-xs text-black/45 dark:text-white/45">
              {item.feedTitle}
            </span>
          </div>

          <div className="mt-1.5">
            <NewsLink item={item} />
          </div>

          {item.text && (
            <p className="mt-1.5 line-clamp-2 break-words text-sm leading-6 text-black/60 dark:text-white/60">
              {item.text}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-light-200 pt-3 dark:border-dark-200">
            <span className="text-xs text-black/40 dark:text-white/40">
              {getFreshness(item.publishedAt).label}
            </span>
            <div className="flex items-center gap-2">
              <Link
                href={researchHref(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
              >
                Исследовать →
              </Link>
              <ReactionBar item={item} />
            </div>
          </div>
        </div>

        {item.imageUrl && <NewsThumbnail url={item.imageUrl} />}
      </div>
    </li>
  );
};

export default NewsCard;
