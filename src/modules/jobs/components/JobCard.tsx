import { cn } from 'src/lib/utils';
import type { Vacancy } from '../types';

type JobCardProps = {
  vacancy: Vacancy;
  selected?: boolean;
};

const formatSalary = (from?: number, to?: number) => {
  const fmt = (n: number) => n.toLocaleString('ru-RU');
  if (from && to) return `${fmt(from)} – ${fmt(to)} ₽`;
  if (from) return `от ${fmt(from)} ₽`;
  if (to) return `до ${fmt(to)} ₽`;
  return 'Вилка не указана';
};

const matchColor = (match: number) => {
  if (match >= 70) return 'bg-green-500/15 text-green-700 dark:text-green-400';
  if (match >= 40)
    return 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400';
  return 'bg-light-200 text-black/60 dark:bg-dark-200 dark:text-white/60';
};

const JobCard = ({ vacancy, selected = false }: JobCardProps) => {
  const {
    title,
    company,
    salaryFrom,
    salaryTo,
    match,
    trust,
    publishedAt,
    source,
  } = vacancy;

  return (
    <article
      className={cn(
        'rounded-xl border p-4 transition-colors border-light-200 dark:border-dark-200',
        selected
          ? 'bg-light-200 dark:bg-dark-200'
          : 'bg-light-secondary dark:bg-dark-secondary hover:bg-light-200 dark:hover:bg-dark-200',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium text-black dark:text-white">
            {title}
          </h3>
          <p className="text-sm text-black/60 dark:text-white/60">{company}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
            matchColor(match),
          )}
        >
          {match}%
        </span>
      </div>

      <p className="mt-2 text-sm text-black/80 dark:text-white/80">
        {formatSalary(salaryFrom, salaryTo)}
      </p>

      <div className="mt-3 flex items-center gap-3 text-xs text-black/50 dark:text-white/50">
        <span>Доверие: {trust}</span>
        <span>{source}</span>
        <time dateTime={publishedAt}>
          {new Date(publishedAt).toLocaleDateString('ru-RU')}
        </time>
      </div>
    </article>
  );
};

export default JobCard;
