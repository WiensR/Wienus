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
      className="rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
    >
      {pending ? 'Собираю…' : 'Собрать дайджест'}
    </button>
  );
};

export default DigestButton;
