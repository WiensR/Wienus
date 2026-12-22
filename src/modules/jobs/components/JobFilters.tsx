import { cn } from '@/lib/utils';
import type { JobFilter } from '../types';

const FILTERS: { value: JobFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'unread', label: 'Непрочитанные' },
  { value: 'like', label: 'Понравились' },
  { value: 'not_fit', label: 'Не подходят' },
  { value: 'active', label: 'В работе' },
];

type JobFiltersProps = {
  value: JobFilter;
  onChange: (value: JobFilter) => void;
};

const JobFilters = ({ value, onChange }: JobFiltersProps) => {
  return (
    <div className="flex flex-wrap gap-2 lg:flex-col">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={f.value === value}
          onClick={() => onChange(f.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-left text-sm transition-colors text-black/70 dark:text-white/70 hover:bg-light-200 dark:hover:bg-dark-200',
            f.value === value &&
              'bg-light-200 dark:bg-dark-200 text-black dark:text-white',
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
};

export default JobFilters;
