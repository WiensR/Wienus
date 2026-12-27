'use client';

import type { MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { markRead } from '../actions';
import type { NewsItem } from '../types';

const MIDDLE_BUTTON = 1;

type NewsLinkProps = {
  item: NewsItem;
};

const NewsLink = ({ item }: NewsLinkProps) => {
  const handleOpen = () => {
    if (!item.readAt) markRead(item.id).catch(console.error);
  };

  const handleAuxClick = (e: MouseEvent) => {
    if (e.button === MIDDLE_BUTTON) handleOpen();
  };

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleOpen}
      onAuxClick={handleAuxClick}
      className={cn(
        'block break-words text-[15px] font-semibold leading-6 transition-colors duration-100 hover:text-brand dark:hover:text-brand-hover',
        item.readAt ? 'text-black/55 dark:text-white/55' : 'text-black dark:text-white',
      )}
    >
      {item.title}
    </a>
  );
};

export default NewsLink;
