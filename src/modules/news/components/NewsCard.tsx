import Link from 'next/link';
import { getFreshness } from '@/modules/core/freshness';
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

const NewsCard = ({ item }: NewsCardProps) => (
  <li className="flex gap-3 rounded-xl border border-light-200 p-4 dark:border-dark-200">
    <div className="min-w-0 flex-1">
      <p className="text-xs text-black/50 dark:text-white/50">
        {item.feedTitle} · {getFreshness(item.publishedAt).label}
      </p>
      <NewsLink item={item} />
      {item.text && (
        <p className="mt-1 line-clamp-3 break-words text-sm text-black/70 dark:text-white/70">
          {item.text}
        </p>
      )}
      <div className="mt-2 flex items-center justify-between gap-2">
        <ReactionBar item={item} />
        <Link
          href={researchHref(item)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-sky-600 hover:underline dark:text-sky-400"
        >
          Исследовать
        </Link>
      </div>
    </div>
    {item.imageUrl && <NewsThumbnail url={item.imageUrl} />}
  </li>
);

export default NewsCard;
