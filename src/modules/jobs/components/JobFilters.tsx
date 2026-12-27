import { cn } from '@/lib/utils';
import type { JobFilter } from '../types';

const FILTERS: { value: JobFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'unread', label: 'Непрочитанные' },
  { value: 'like', label: 'Лайкнутые' },
  { value: 'not_fit', label: 'Не подходят' },
  { value: 'active', label: 'В работе' },
];

type JobFiltersProps = {
  value: JobFilter;
  onChange: (value: JobFilter) => void;
  counts?: Record<JobFilter, number>;
};

const JobFilters = ({ value, onChange, counts }: JobFiltersProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={f.value === value}
          onClick={() => onChange(f.value)}
          className={cn(
            'flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-100',
            f.value === value
              ? 'bg-brand-tintLight text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
              : 'text-black/60 hover:bg-light-raised hover:text-black dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white',
          )}
        >
          <span>{f.label}</span>
          {counts && (
            <span className="font-mono text-[11px] tabular-nums opacity-70">
              {counts[f.value] ?? 0}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

export default JobFilters;
