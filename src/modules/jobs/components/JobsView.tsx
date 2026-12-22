'use client';

import { useState } from 'react';
import { useHotkeys } from '@/modules/core/hooks/useHotkeys';
import JobCard from './JobCard';
import JobFilters from './JobFilters';
import type { JobFilter, Reaction, Vacancy, VacancyState } from '../types';
import { toast } from 'sonner';
import { saveVacancyState } from '../actions';

const DEFAULT_STATE: VacancyState = { isRead: false, reaction: 'none' };

const matchesFilter = (state: VacancyState, filter: JobFilter) => {
  if (filter === 'all') return true;
  if (filter === 'unread') return !state.isRead;
  return state.reaction === filter;
};

type JobsViewProps = {
  vacancies: Vacancy[];
  initialStates: Record<string, VacancyState>;
};

const JobsView = ({ vacancies, initialStates }: JobsViewProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<JobFilter>('all');
  const [states, setStates] = useState<Record<string, VacancyState>>({});

  const getState = (id: string) => states[id] ?? DEFAULT_STATE;

  const updateState = async (id: string, patch: Partial<VacancyState>) => {
    const previous = getState(id);
    const next = { ...previous, ...patch };

    setStates((prev) => ({ ...prev, [id]: next }));

    try {
      await saveVacancyState(id, next);
    } catch {
      setStates((prev) => ({ ...prev, [id]: previous }));
      toast.error('Не удалось сохранить статус');
    }
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
    if (!getState(id).isRead) updateState(id, { isRead: true });
  };

  const handleReact = (id: string, reaction: Reaction) => {
    const isSame = getState(id).reaction === reaction;
    updateState(id, { reaction: isSame ? 'none' : reaction });
  };

  const handleFilterChange = (next: JobFilter) => {
    setFilter(next);
    setSelectedId(null);
  };

  const selected = vacancies.find((v) => v.id === selectedId);
  const visible = vacancies.filter(
    (v) => v.id === selectedId || matchesFilter(getState(v.id), filter),
  );

  const moveSelection = (step: 1 | -1) => {
    if (visible.length === 0) return;

    const index = visible.findIndex((v) => v.id === selectedId);
    const nextIndex =
      index === -1
        ? 0
        : Math.min(Math.max(index + step, 0), visible.length - 1);

    handleSelect(visible[nextIndex].id);
  };

  useHotkeys({
    KeyJ: () => moveSelection(1),
    KeyK: () => moveSelection(-1),
    KeyL: () => selectedId && handleReact(selectedId, 'like'),
    KeyX: () => selectedId && handleReact(selectedId, 'not_fit'),
  });

  return (
    <div className="flex flex-col gap-4 pt-6 pb-24 lg:flex-row lg:pb-6">
      <aside className="shrink-0 lg:w-52">
        <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
          Фильтры
        </h2>
        <JobFilters value={filter} onChange={handleFilterChange} />

        <p className="mt-6 hidden text-xs leading-6 text-black/50 dark:text-white/50 lg:block">
          <kbd>J</kbd> / <kbd>K</kbd> вниз и вверх
          <br />
          <kbd>L</kbd> нравится
          <br />
          <kbd>X</kbd> не подходит
        </p>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="text-2xl font-medium text-black dark:text-white">
          Вакансии ({visible.length})
        </h1>
        {visible.map((v) => (
          <JobCard
            key={v.id}
            vacancy={v}
            state={getState(v.id)}
            selected={v.id === selectedId}
            onSelect={() => handleSelect(v.id)}
            onReact={(reaction) => handleReact(v.id, reaction)}
          />
        ))}
        {visible.length === 0 && (
          <p className="text-sm text-black/50 dark:text-white/50">
            Здесь пока пусто
          </p>
        )}
      </section>

      <aside className="hidden w-80 shrink-0 self-start rounded-xl border border-light-200 p-4 dark:border-dark-200 xl:block">
        {selected ? (
          <>
            <h2 className="font-medium text-black dark:text-white">
              {selected.title}
            </h2>
            <p className="text-sm text-black/60 dark:text-white/60">
              {selected.company}
            </p>
          </>
        ) : (
          <p className="text-sm text-black/50 dark:text-white/50">
            Выбери вакансию из списка
          </p>
        )}
      </aside>
    </div>
  );
};

export default JobsView;
