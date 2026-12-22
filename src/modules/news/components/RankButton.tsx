'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { getEmbeddingModel } from '@/modules/core/chatModel';
import { rankNewsAction } from '../rankActions';

const RankButton = () => {
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      try {
        const result = await rankNewsAction({ model: getEmbeddingModel() });
        if (result.ok) toast.success('Лента отсортирована по интересам');
        else toast.error(result.error);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="rounded-lg px-3 py-2 text-sm text-sky-600 hover:bg-light-200 disabled:opacity-60 dark:text-sky-400 dark:hover:bg-dark-200"
    >
      {pending ? 'Считаю…' : 'Подобрать по интересам'}
    </button>
  );
};

export default RankButton;
