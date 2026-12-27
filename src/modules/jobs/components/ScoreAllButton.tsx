import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { useQueue } from '@/modules/core/hooks/useQueue';
import { scoreVacancy } from '../matchActions';
import type { Vacancy } from '../types';

type ScoreAllButtonProps = {
  vacancies: Vacancy[];
};

const ScoreAllButton = ({ vacancies }: ScoreAllButtonProps) => {
  const { progress, run, stop } = useQueue();
  const queue = vacancies.filter((v) => v.match === null && v.description);

  const handleStart = async () => {
    let done = 0;
    let lastError = '';

    await run(queue, async (vacancy) => {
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
    });

    if (done > 0) toast.success(`Оценено вакансий: ${done}`);
    if (lastError) toast.error(lastError);
  };

  if (!progress && queue.length === 0) return null;

  return (
    <button
      type="button"
      onClick={progress ? stop : handleStart}
      className="rounded-lg px-3 py-2 text-sm text-brand hover:bg-light-200 dark:text-brand-hover dark:hover:bg-dark-200"
    >
      {progress
        ? `Оцениваю ${progress.current} из ${progress.total}. Остановить`
        : `Оценить все (${queue.length})`}
    </button>
  );
};

export default ScoreAllButton;
