import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { scoreVacancy } from '../matchActions';
import type { Vacancy } from '../types';

type ScoreAllButtonProps = {
  vacancies: Vacancy[];
};

const ScoreAllButton = ({ vacancies }: ScoreAllButtonProps) => {
  const [progress, setProgress] = useState<string | null>(null);
  const stopRef = useRef(false);

  useEffect(
    () => () => {
      stopRef.current = true;
    },
    [],
  );

  const queue = vacancies.filter((v) => v.match === null && v.description);

  const handleStart = async () => {
    stopRef.current = false;
    let done = 0;
    let lastError = '';

    for (const [i, vacancy] of queue.entries()) {
      if (stopRef.current) break;
      setProgress(`${i + 1} из ${queue.length}`);

      try {
        const result = await scoreVacancy({
          id: vacancy.id,
          model: getChatModel(),
        });

        if (result.ok) done += 1;
        else lastError = result.error;
      } catch {
        lastError = 'Сервер не ответил';
      }
    }

    setProgress(null);
    if (done > 0) toast.success(`Оценено вакансий: ${done}`);
    if (lastError) toast.error(lastError);
  };

  if (progress) {
    return (
      <button
        type="button"
        onClick={() => {
          stopRef.current = true;
        }}
        className="rounded-lg px-3 py-2 text-sm text-black/60 hover:bg-light-200 dark:text-white/60 dark:hover:bg-dark-200"
      >
        Оцениваю {progress}. Остановить
      </button>
    );
  }

  if (queue.length === 0) return null;

  return (
    <button
      type="button"
      onClick={handleStart}
      className="rounded-lg px-3 py-2 text-sm text-sky-600 hover:bg-light-200 dark:text-sky-400 dark:hover:bg-dark-200"
    >
      Оценить все ({queue.length})
    </button>
  );
};

export default ScoreAllButton;
