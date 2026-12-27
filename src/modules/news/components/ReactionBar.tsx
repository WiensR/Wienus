'use client';

import { useOptimistic, useTransition } from 'react';
import { Bookmark, ThumbsDown, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { setReaction, toggleSaved } from '../actions';
import type { NewsItem, NewsReaction } from '../types';

type ReactionBarProps = {
  item: NewsItem;
};

const buttonClass =
  'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-100';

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
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={saved ? 'Убрать из сохранённого' : 'Сохранить'}
        aria-pressed={saved}
        onClick={save}
        className={cn(
          buttonClass,
          'hover:bg-light-raised dark:hover:bg-dark-raised',
          saved
            ? 'text-accent'
            : 'text-black/45 hover:text-black dark:text-white/45 dark:hover:text-white',
        )}
      >
        <Bookmark
          size={15}
          strokeWidth={1.5}
          fill={saved ? 'currentColor' : 'none'}
        />
      </button>
      <button
        type="button"
        aria-label="Нравится"
        aria-pressed={reaction === 'like'}
        onClick={() => react('like')}
        className={cn(
          buttonClass,
          'hover:bg-light-raised dark:hover:bg-dark-raised',
          reaction === 'like'
            ? 'text-brand dark:text-brand-hover'
            : 'text-black/45 hover:text-black dark:text-white/45 dark:hover:text-white',
        )}
      >
        <ThumbsUp size={15} strokeWidth={1.5} />
      </button>
      <button
        type="button"
        aria-label="Не нравится"
        aria-pressed={reaction === 'dislike'}
        onClick={() => react('dislike')}
        className={cn(
          buttonClass,
          'hover:bg-light-raised dark:hover:bg-dark-raised',
          reaction === 'dislike'
            ? 'text-red-500 dark:text-red-400'
            : 'text-black/45 hover:text-black dark:text-white/45 dark:hover:text-white',
        )}
      >
        <ThumbsDown size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default ReactionBar;
