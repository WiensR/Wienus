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
      className="h-9 rounded-lg px-3 text-[13px] text-brand transition-colors duration-100 hover:bg-light-raised disabled:opacity-60 dark:text-brand-hover dark:hover:bg-dark-raised"
    >
      {pending ? 'Считаю…' : 'Подобрать по интересам'}
    </button>
  );
};

export default RankButton;
