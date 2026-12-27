'use client';

import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Discover,
  discoverHost,
  discoverHref,
  discoverThumb,
} from './types';

type Props = {
  item: Discover;
  saved: boolean;
  onToggleSave: (item: Discover) => void;
};

const StoryCard = ({ item, saved, onToggleSave }: Props) => (
  <article className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-light-200 bg-light-secondary transition-colors duration-100 hover:border-brand dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand-hover">
    <Link href={discoverHref(item.url)} target="_blank" className="group block">
      <div className="aspect-video w-full overflow-hidden border-b border-light-200 bg-light-raised dark:border-dark-200 dark:bg-dark-raised">
        <img
          src={discoverThumb(item.thumbnail)}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h3 className="font-editorial text-[15px] font-semibold leading-[22px] text-black text-balance line-clamp-3 group-hover:text-brand dark:text-white dark:group-hover:text-brand-hover">
          {item.title}
        </h3>
        <p className="font-editorialBody text-sm leading-[22px] text-black/60 text-pretty line-clamp-3 dark:text-white/60">
          {item.content}
        </p>
      </div>
    </Link>
    <div className="flex items-center justify-between gap-3 px-4 pb-4">
      <span className="text-xs text-black/45 dark:text-white/45">
        {discoverHost(item.url)}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={saved ? 'Убрать из сохранённых' : 'Сохранить'}
          aria-pressed={saved}
          onClick={() => onToggleSave(item)}
          className={cn(
            'inline-flex h-8 w-8 items-center justify-center rounded border border-light-200 text-black/50 transition-colors duration-100 hover:border-brand hover:text-black dark:border-dark-200 dark:text-white/50 dark:hover:border-brand-hover dark:hover:text-white',
            saved && 'border-brand text-brand dark:border-brand-hover dark:text-brand-hover',
          )}
        >
          <Bookmark size={15} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <Link
          href={discoverHref(item.url)}
          target="_blank"
          className="inline-flex h-8 items-center rounded px-2 text-[13px] font-medium text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
        >
          Исследовать →
        </Link>
      </div>
    </div>
  </article>
);

export default StoryCard;
