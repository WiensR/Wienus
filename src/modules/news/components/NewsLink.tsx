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
        'mt-1 block break-words font-medium text-black hover:underline dark:text-white',
        item.readAt && 'text-black/50 dark:text-white/50',
      )}
    >
      {item.title}
    </a>
  );
};

export default NewsLink;
