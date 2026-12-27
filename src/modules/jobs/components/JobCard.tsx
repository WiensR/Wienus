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

// Свежесть 0–100: 100 — только что опубликовано, 0 — 30 дней и больше.
const freshnessScore = (publishedAt: string) => {
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(publishedAt)) / (24 * 60 * 60 * 1000)),
  );
  return Math.max(0, Math.round(100 - (days / 30) * 100));
};

const scoreTone = (value: number) => {
  if (value >= 70) return 'text-brand-onTintDark bg-brand-tintDark dark:bg-brand-tintDark';
  if (value >= 40) return 'text-accent-onTintDark bg-accent-tintDark';
  return 'text-black/50 bg-light-raised dark:text-white/50 dark:bg-dark-raised';
};

const ScoreBadge = ({ label, value }: { label: string; value: number }) => (
  <span
    className={cn(
      'inline-flex h-5 items-center rounded-full px-2 font-mono text-[11px] tabular-nums',
      scoreTone(value),
    )}
  >
    {label} {value}
  </span>
);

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
  const fresh = freshnessScore(publishedAt);

  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (selected) cardRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <article
      ref={cardRef}
      className={cn(
        'relative scroll-mt-6 scroll-mb-24 rounded-xl border p-4 transition-colors duration-100 lg:scroll-mb-6',
        selected
          ? 'border-l-2 border-l-brand border-light-200 bg-light-raised dark:border-dark-200 dark:border-l-brand-hover dark:bg-dark-raised'
          : 'border-light-200 bg-light-secondary hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:bg-dark-raised',
        state.reaction === 'not_fit' && 'opacity-50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3
          className={cn(
            'min-w-0 truncate text-[15px] leading-6 text-black dark:text-white',
            state.isRead ? 'font-medium' : 'font-semibold',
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
        <span
          className={cn(
            'shrink-0 text-xs text-black/45 dark:text-white/45',
            isStale && 'text-accent-onTintDark dark:text-accent-onTintDark',
          )}
        >
          {label}
        </span>
      </div>

      <p className="mt-1 truncate text-xs text-black/55 dark:text-white/55">
        {company} · {formatSalary(currency, salaryFrom, salaryTo)}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {match !== null && <ScoreBadge label="match" value={match} />}
        <ScoreBadge label="trust" value={trust} />
        <ScoreBadge label="fresh" value={fresh} />

        {state.stage !== 'none' && (
          <span className="inline-flex h-5 items-center rounded-full border border-brand px-2 text-[11px] text-brand dark:border-brand-hover dark:text-brand-hover">
            {stageLabels[state.stage]}
          </span>
        )}

        <div className="relative z-10 ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Нравится"
            aria-pressed={state.reaction === 'like'}
            onClick={() => onReact('like')}
            className={cn(
              'rounded-md p-1.5 text-black/35 transition-colors duration-100 hover:text-brand dark:text-white/35 dark:hover:text-brand-hover',
              state.reaction === 'like' && 'text-brand dark:text-brand-hover',
            )}
          >
            <ThumbsUp size={15} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Не подходит"
            aria-pressed={state.reaction === 'not_fit'}
            onClick={() => onReact('not_fit')}
            className={cn(
              'rounded-md p-1.5 text-black/35 transition-colors duration-100 hover:text-red-500 dark:text-white/35 dark:hover:text-red-400',
              state.reaction === 'not_fit' && 'text-red-500 dark:text-red-400',
            )}
          >
            <X size={15} strokeWidth={1.5} />
          </button>
          <span className="ml-1 inline-flex h-5 items-center rounded-full border border-light-200 bg-light-primary px-2 text-[11px] text-black/50 dark:border-dark-200 dark:bg-dark-primary dark:text-white/50">
            {source}
          </span>
        </div>
      </div>
    </article>
  );
};

export default JobCard;
