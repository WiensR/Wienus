import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { ThumbsUp, X } from 'lucide-react';
import { stageLabels } from '../types';
import type { Reaction, Vacancy, VacancyState, Currency } from '../types';
import { getFreshness } from '../../core/freshness';

type JobCardProps = {
  vacancy: Vacancy;
  state: VacancyState;
  selected?: boolean;
  onSelect: () => void;
  onReact: (reaction: Reaction) => void;
};

const currencySymbols: Record<Currency, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
  KZT: '₸',
  BYN: 'Br',
};

const formatSalary = (
  currency: Currency,
  from?: number | null,
  to?: number | null,
) => {
  const fmt = (n: number) => n.toLocaleString('ru-RU');
  const symbol = currencySymbols[currency];
  if (from && to) return `${fmt(from)} – ${fmt(to)} ${symbol}`;
  if (from) return `от ${fmt(from)} ${symbol}`;
  if (to) return `до ${fmt(to)} ${symbol}`;
  return 'Вилка не указана';
};

const matchColor = (match: number) => {
  if (match >= 70) return 'bg-green-500/15 text-green-700 dark:text-green-400';
  if (match >= 40)
    return 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400';
  return 'bg-light-200 text-black/60 dark:bg-dark-200 dark:text-white/60';
};

const JobCard = ({
  vacancy,
  state,
  selected = false,
  onSelect,
  onReact,
}: JobCardProps) => {
  const {
    title,
    company,
    salaryFrom,
    salaryTo,
    currency,
    match,
    trust,
    publishedAt,
    source,
  } = vacancy;

  const { label, isStale } = getFreshness(publishedAt);

  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (selected) cardRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <article
      ref={cardRef}
      className={cn(
        'relative scroll-mt-6 scroll-mb-24 lg:scroll-mb-6 rounded-xl border p-4 transition-colors border-light-200 dark:border-dark-200',
        selected
          ? 'bg-light-200 dark:bg-dark-200'
          : 'bg-light-secondary dark:bg-dark-secondary hover:bg-light-200 dark:hover:bg-dark-200',
        state.reaction === 'not_fit' && 'opacity-50',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={cn(
              'text-black dark:text-white',
              state.isRead ? 'font-normal' : 'font-bold',
            )}
          >
            <button
              type="button"
              onClick={onSelect}
              className="block w-full truncate text-left after:absolute after:inset-0 after:rounded-xl"
            >
              {title}
            </button>
          </h3>
          <p className="text-sm text-black/60 dark:text-white/60">{company}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
            matchColor(match ?? 0),
          )}
        >
          {match === null ? '—' : `${match}%`}
        </span>
      </div>

      <p className="mt-2 text-sm text-black/80 dark:text-white/80">
        {formatSalary(currency, salaryFrom, salaryTo)}
      </p>

      <div className="mt-3 flex items-center gap-3 text-xs text-black/50 dark:text-white/50">
        <span>Доверие: {trust}</span>
        {state.stage !== 'none' && (
          <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-sky-700 dark:text-sky-400">
            {stageLabels[state.stage]}
          </span>
        )}
        <span>{source}</span>
        <time
          dateTime={publishedAt}
          title={new Date(publishedAt).toLocaleDateString('ru-RU')}
          className={cn(isStale && 'text-yellow-700 dark:text-yellow-400')}
        >
          {label}
        </time>

        <div className="relative z-10 ml-auto flex gap-1">
          <button
            type="button"
            aria-label="Нравится"
            aria-pressed={state.reaction === 'like'}
            onClick={() => onReact('like')}
            className={cn(
              'rounded-lg p-1.5 hover:text-green-600',
              state.reaction === 'like' && 'text-green-600 dark:text-green-400',
            )}
          >
            <ThumbsUp size={16} />
          </button>
          <button
            type="button"
            aria-label="Не подходит"
            aria-pressed={state.reaction === 'not_fit'}
            onClick={() => onReact('not_fit')}
            className={cn(
              'rounded-lg p-1.5 hover:text-red-600',
              state.reaction === 'not_fit' && 'text-red-600 dark:text-red-400',
            )}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default JobCard;
