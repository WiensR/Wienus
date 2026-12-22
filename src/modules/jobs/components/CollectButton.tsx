'use client';

import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { useQueue } from '@/modules/core/hooks/useQueue';
import { collectSource } from '../sourceActions';
import type { JobSource } from '../types';

type CollectButtonProps = {
  sources: JobSource[];
};

const CollectButton = ({ sources }: CollectButtonProps) => {
  const { progress, run, stop } = useQueue();

  const handleStart = async () => {
    let added = 0;

    await run(sources, async (source) => {
      try {
        const result = await collectSource({
          id: source.id,
          model: getChatModel(),
        });

        if (result.ok) added += result.added;
        else toast.error(result.error);
      } catch {
        toast.error(`${source.title}: сервер не ответил`);
      }
    });

    toast.success(`Новых вакансий: ${added}`);
  };

  if (sources.length === 0) return null;

  return (
    <button
      type="button"
      onClick={progress ? stop : handleStart}
      className="mt-4 rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
    >
      {progress
        ? `Читаю источник ${progress.current} из ${progress.total}. Остановить`
        : 'Собрать вакансии'}
    </button>
  );
};

export default CollectButton;
