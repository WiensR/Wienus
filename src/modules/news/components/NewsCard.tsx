import { getFreshness } from '@/modules/core/freshness';
import type { NewsItem } from '../types';
import NewsLink from './NewsLink';

type NewsCardProps = {
  item: NewsItem;
};

const NewsCard = ({ item }: NewsCardProps) => (
  <li className="rounded-xl border border-light-200 p-4 dark:border-dark-200">
    <p className="text-xs text-black/50 dark:text-white/50">
      {item.feedTitle} · {getFreshness(item.publishedAt).label}
    </p>
    <NewsLink item={item} />
    {item.text && (
      <p className="mt-1 line-clamp-3 break-words text-sm text-black/70 dark:text-white/70">
        {item.text}
      </p>
    )}
  </li>
);

export default NewsCard;
