'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { makeDigest } from '../digestActions';

const DigestButton = () => {
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      try {
        const result = await makeDigest({ model: getChatModel() });
        if (result.ok) toast.success('Дайджест готов');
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
      className="h-9 rounded-lg border border-light-200 px-3 text-[13px] text-black/80 transition-colors duration-100 hover:bg-light-raised disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-raised"
    >
      {pending ? 'Собираю…' : 'Собрать дайджест'}
    </button>
  );
};

export default DigestButton;
