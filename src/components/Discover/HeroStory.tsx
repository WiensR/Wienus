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
  /** Картинка слева, текст справа (второй крупный материал) */
  flipped?: boolean;
};

const HeroStory = ({ item, saved, onToggleSave, flipped = false }: Props) => (
  <article
    className={cn(
      'grid grid-cols-1 items-center gap-6 rounded-xl border border-light-200 bg-light-secondary p-5 transition-[transform,border-color] duration-150 ease-out hover:border-brand motion-safe:hover:-translate-y-px dark:border-dark-200 dark:bg-dark-secondary lg:grid-cols-12',
    )}
  >
    <div
      className={cn(
        'flex flex-col gap-3 lg:col-span-7',
        flipped && 'lg:order-2',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-accent-tintLight px-2.5 py-0.5 text-xs text-accent-onTintLight dark:bg-accent-tintDark dark:text-accent-onTintDark">
          Выбор редакции
        </span>
        <span className="text-xs text-ink-muted">
          {discoverHost(item.url)}
        </span>
      </div>

      <Link href={discoverHref(item.url)} target="_blank" className="group">
        <h2 className="font-editorial text-[28px] font-semibold leading-9 tracking-[-0.4px] text-ink text-balance group-hover:text-brand">
          {item.title}
        </h2>
      </Link>

      <p className="font-editorialBody max-w-prose text-sm leading-[22px] text-ink-secondary text-pretty line-clamp-4">
        {item.content}
      </p>

      <div className="flex items-center justify-between pt-1">
        <Link
          href={discoverHref(item.url)}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand transition-colors duration-100 hover:text-brand-hover"
        >
          Исследовать →
        </Link>
        <button
          type="button"
          aria-label={saved ? 'Убрать из сохранённых' : 'Сохранить'}
          aria-pressed={saved}
          onClick={() => onToggleSave(item)}
          className={cn(
            'inline-flex h-8 w-8 items-center justify-center rounded border border-light-200 bg-light-raised text-ink-secondary transition-colors duration-100 hover:border-brand hover:text-ink dark:border-dark-200 dark:bg-dark-raised ',
            saved && 'border-brand text-brand  ',
          )}
        >
          <Bookmark size={15} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>

    <div className={cn('lg:col-span-5', flipped && 'lg:order-1')}>
      <Link
        href={discoverHref(item.url)}
        target="_blank"
        className="block aspect-video w-full overflow-hidden rounded-lg border border-light-200 bg-light-raised dark:border-dark-200 dark:bg-dark-raised"
      >
        <img
          src={discoverThumb(item.thumbnail)}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </Link>
    </div>
  </article>
);

export default HeroStory;
