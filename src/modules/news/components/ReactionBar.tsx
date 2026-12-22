'use client';

import { useOptimistic, useTransition } from 'react';
import { Bookmark, ThumbsDown, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { setReaction, toggleSaved } from '../actions';
import type { NewsItem, NewsReaction } from '../types';

type ReactionBarProps = {
  item: NewsItem;
};

const buttonClass = 'rounded-lg p-1.5 transition-colors';

const ReactionBar = ({ item }: ReactionBarProps) => {
  const [reaction, setOptimisticReaction] = useOptimistic(item.reaction);
  const [saved, setOptimisticSaved] = useOptimistic(item.savedAt !== null);
  const [, startTransition] = useTransition();

  const react = (next: NewsReaction) => {
    const value = reaction === next ? 'none' : next;

    startTransition(async () => {
      setOptimisticReaction(value);
      await setReaction(item.id, value);
    });
  };

  const save = () => {
    const value = !saved;

    startTransition(async () => {
      setOptimisticSaved(value);
      await toggleSaved(item.id);
    });
  };

  return (
    <div className="flex items-center gap-1 text-black/40 dark:text-white/40">
      <button
        type="button"
        aria-label="Нравится"
        aria-pressed={reaction === 'like'}
        onClick={() => react('like')}
        className={cn(
          buttonClass,
          'hover:text-green-600',
          reaction === 'like' && 'text-green-600 dark:text-green-400',
        )}
      >
        <ThumbsUp size={16} />
      </button>
      <button
        type="button"
        aria-label="Не нравится"
        aria-pressed={reaction === 'dislike'}
        onClick={() => react('dislike')}
        className={cn(
          buttonClass,
          'hover:text-red-500',
          reaction === 'dislike' && 'text-red-500 dark:text-red-400',
        )}
      >
        <ThumbsDown size={16} />
      </button>
      <button
        type="button"
        aria-label="Сохранить"
        aria-pressed={saved}
        onClick={save}
        className={cn(
          buttonClass,
          'hover:text-sky-600',
          saved && 'text-sky-600 dark:text-sky-400',
        )}
      >
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
};

export default ReactionBar;
