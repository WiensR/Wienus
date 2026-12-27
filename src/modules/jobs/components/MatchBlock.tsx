import { useState, type ReactNode } from 'react';
import { Check, Minus, X } from 'lucide-react';
import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { scoreVacancy } from '../matchActions';
import type { Requirement, Vacancy } from '../types';

const FIT_ICONS: Record<Requirement['fit'], ReactNode> = {
  yes: <Check size={14} aria-label="Есть" className="text-green-600" />,
  partial: (
    <Minus size={14} aria-label="Частично" className="text-yellow-600" />
  ),
  no: <X size={14} aria-label="Нет" className="text-red-600" />,
};

type MatchBlockProps = {
  vacancy: Vacancy;
};

const MatchBlock = ({ vacancy }: MatchBlockProps) => {
  const [isPending, setIsPending] = useState(false);
  const { match, matchDetails } = vacancy;

  const handleScore = async () => {
    setIsPending(true);

    try {
      const result = await scoreVacancy({
        id: vacancy.id,
        model: getChatModel(),
      });

      if (!result.ok) toast.error(result.error);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="mt-4 rounded-lg bg-light-secondary p-3 text-sm dark:bg-dark-secondary">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-black dark:text-white">
          {match === null ? 'Ещё не оценена' : `Совпадение ${match}%`}
        </span>
        <button
          type="button"
          onClick={handleScore}
          disabled={isPending}
          className="text-brand hover:underline disabled:opacity-60 dark:text-brand-hover"
        >
          {isPending ? 'Оцениваю…' : match === null ? 'Оценить' : 'Пересчитать'}
        </button>
      </div>

      {matchDetails && (
        <ul className="mt-3 flex flex-col gap-1.5 text-black/80 dark:text-white/80">
          {matchDetails.requirements.map((r, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0">{FIT_ICONS[r.fit]}</span>
              <span>
                {r.name}
                {!r.important && (
                  <span className="text-black/50 dark:text-white/50">
                    {' '}
                    (плюсом)
                  </span>
                )}
              </span>
            </li>
          ))}
          {matchDetails.minuses.map((text, i) => (
            <li key={`minus-${i}`} className="text-red-600 dark:text-red-400">
              {text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MatchBlock;
