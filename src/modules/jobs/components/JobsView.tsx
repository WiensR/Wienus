'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useHotkeys } from '@/modules/core/hooks/useHotkeys';
import JobCard from './JobCard';
import JobFilters from './JobFilters';
import ImportForm from './ImportForm';
import MatchBlock from './MatchBlock';
import ScoreAllButton from './ScoreAllButton';
import TrustBlock from './TrustBlock';
import type {
  JobFilter,
  Reaction,
  Vacancy,
  VacancyState,
  JobStage,
  VacancyEvent,
  CompanyInfo,
} from '../types';
import { toast } from 'sonner';
import { deleteVacancy, saveStage, saveVacancyState } from '../actions';
import StageBlock from './StageBlock';
import EventLog from './EventLog';
import CompanyBlock from './CompanyBlock';
import { normalizeCompany } from '../company/normalize';
import { searchVacancies } from '../searchActions';

const DEFAULT_STATE: VacancyState = {
  isRead: false,
  reaction: 'none',
  stage: 'none',
  nextStepAt: null,
};

const matchesFilter = (state: VacancyState, filter: JobFilter) => {
  if (filter === 'all') return true;
  if (filter === 'unread') return !state.isRead;
  if (filter === 'active') return state.stage !== 'none';
  return state.reaction === filter;
};

const matchesQuery = (v: Vacancy, query: string, skip = false) => {
  if (skip) return true;
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const text = `${v.title} ${v.company} ${v.description ?? ''}`.toLowerCase();
  return words.every((word) => text.includes(word));
};
const matchesThresholds = (v: Vacancy, minMatch: number, minTrust: number) => {
  const matchOk = minMatch === 0 || (v.match ?? -1) >= minMatch;
  return matchOk && v.trust >= minTrust;
};

const matchesSalary = (v: Vacancy, minSalary: number) => {
  if (minSalary === 0) return true;
  if (v.currency !== 'RUB') return false;

  const top = v.salaryTo ?? v.salaryFrom;
  return typeof top === 'number' && top >= minSalary;
};

const askHref = (vacancy: Vacancy) => {
  const salary =
    vacancy.salaryFrom || vacancy.salaryTo
      ? ` Вилка: ${vacancy.salaryFrom ?? '?'} – ${vacancy.salaryTo ?? '?'} ${vacancy.currency}.`
      : '';
  const url = vacancy.url ? ` Ссылка: ${vacancy.url}.` : '';

  const prompt =
    `Разбери эту вакансию: ${vacancy.title} — ${vacancy.company}.` +
    salary +
    url +
    ' Какие ключевые требования, чего мне не хватает по резюме, и какие 5 вопросов зададут на собеседовании?';

  return `/?q=${encodeURIComponent(prompt)}`;
};

type JobsViewProps = {
  vacancies: Vacancy[];
  initialStates: Record<string, VacancyState>;
  initialEvents: Record<string, VacancyEvent[]>;
  companies: Record<string, CompanyInfo>;
  dueSources: number;
};

const JobsView = ({
  vacancies,
  initialStates,
  initialEvents,
  companies,
  dueSources,
}: JobsViewProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<JobFilter>('all');
  const [sort, setSort] = useState<'date' | 'match'>('date');
  const [states, setStates] = useState(initialStates);
  const [events, setEvents] = useState(initialEvents);
  const [query, setQuery] = useState('');
  const [minMatch, setMinMatch] = useState(0);
  const [minTrust, setMinTrust] = useState(0);
  const [minSalary, setMinSalary] = useState(0);
  const [semanticHits, setSemanticHits] = useState<
    { id: string; score: number }[] | null
  >(null);
  const [semanticPending, startSemantic] = useTransition();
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

  const handleStage = async (
    id: string,
    stage: JobStage,
    nextStepAt: string | null,
  ) => {
    const previous = getState(id);

    setStates((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? DEFAULT_STATE), stage, nextStepAt },
    }));

    try {
      const event = await saveStage(id, stage, nextStepAt);

      if (event) {
        setEvents((prev) => ({
          ...prev,
          [id]: [...(prev[id] ?? []), event],
        }));
      }
    } catch {
      setStates((prev) => ({ ...prev, [id]: previous }));
      toast.error('Не удалось сохранить этап');
    }
  };

  const handleFilterChange = (next: JobFilter) => {
    setFilter(next);
    setSelectedId(null);
  };

  const handleImported = (id: string) => {
    setFilter('all');
    setSelectedId(id);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить вакансию вместе с отметками?')) return;

    try {
      await deleteVacancy(id);
      setSelectedId(null);
    } catch {
      toast.error('Не удалось удалить вакансию');
    }
  };

  const handleSemantic = () => {
    if (semanticHits) {
      setSemanticHits(null);
      return;
    }

    startSemantic(async () => {
      try {
        const result = await searchVacancies({ query });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        setSemanticHits(result.hits);
        if (result.hits.length === 0) toast.info('Ничего похожего не нашлось');
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  const semanticScores = semanticHits
    ? new Map(semanticHits.map((hit) => [hit.id, hit.score]))
    : null;

  const selected = vacancies.find((v) => v.id === selectedId);
  const filtered = vacancies.filter(
    (v) =>
      v.id === selectedId ||
      (matchesFilter(getState(v.id), filter) &&
        matchesQuery(v, query, semanticScores !== null) &&
        matchesThresholds(v, minMatch, minTrust) &&
        matchesSalary(v, minSalary) &&
        (!semanticScores || semanticScores.has(v.id))),
  );

  const visible = semanticScores
    ? [...filtered].sort(
        (a, b) =>
          (semanticScores.get(b.id) ?? 0) - (semanticScores.get(a.id) ?? 0),
      )
    : sort === 'match'
      ? [...filtered].sort((a, b) => (b.match ?? -1) - (a.match ?? -1))
      : filtered;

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
    KeyA: () =>
      selectedId &&
      handleStage(selectedId, 'applied', getState(selectedId).nextStepAt),
  });

  return (
    <div className="flex flex-col gap-4 pt-6 pb-24 lg:flex-row lg:pb-6">
      <aside className="shrink-0 lg:w-52">
        <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
          Фильтры
        </h2>
        <JobFilters value={filter} onChange={handleFilterChange} />

        <label className="mt-4 flex items-center justify-between gap-2 px-3 text-xs text-black/60 dark:text-white/60">
          Подходящесть
          <select
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            className="rounded border border-light-200 bg-transparent px-1 py-0.5 text-black/80 dark:border-dark-200 dark:text-white/80"
          >
            <option value={0}>любая</option>
            <option value={40}>от 40</option>
            <option value={70}>от 70</option>
          </select>
        </label>

        <label className="mt-2 flex items-center justify-between gap-2 px-3 text-xs text-black/60 dark:text-white/60">
          Доверие
          <select
            value={minTrust}
            onChange={(e) => setMinTrust(Number(e.target.value))}
            className="rounded border border-light-200 bg-transparent px-1 py-0.5 text-black/80 dark:border-dark-200 dark:text-white/80"
          >
            <option value={0}>любое</option>
            <option value={50}>от 50</option>
            <option value={70}>от 70</option>
          </select>
        </label>
        <label className="mt-2 flex items-center justify-between gap-2 px-3 text-xs text-black/60 dark:text-white/60">
          Зарплата от
          <select
            value={minSalary}
            onChange={(e) => setMinSalary(Number(e.target.value))}
            className="rounded border border-light-200 bg-transparent px-1 py-0.5 text-black/80 dark:border-dark-200 dark:text-white/80"
          >
            <option value={0}>любая</option>
            <option value={50000}>50 тыс.</option>
            <option value={100000}>100 тыс.</option>
            <option value={150000}>150 тыс.</option>
            <option value={200000}>200 тыс.</option>
            <option value={250000}>250 тыс.</option>
          </select>
        </label>
        <Link
          href="/jobs/profile"
          className="mt-4 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Мой профиль
        </Link>

        <Link
          href="/jobs/sources"
          className="mt-2 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Источники
          {dueSources > 0 && (
            <span className="ml-2 rounded-full bg-yellow-500/15 px-2 py-0.5 text-xs text-yellow-700 dark:text-yellow-400">
              проверить: {dueSources}
            </span>
          )}
        </Link>

        <Link
          href="/jobs/digest"
          className="mt-2 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Дайджест
        </Link>
        <Link
          href="/jobs/stats"
          className="mt-2 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Статистика
        </Link>

        <Link
          href="/jobs/market"
          className="mt-2 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Рынок
        </Link>

        <Link
          href="/jobs/companies"
          className="mt-2 block px-3 text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Компании
        </Link>

        <p className="mt-6 hidden text-xs leading-6 text-black/50 dark:text-white/50 lg:block">
          <kbd>J</kbd> / <kbd>K</kbd> вниз и вверх
          <br />
          <kbd>L</kbd> нравится
          <br />
          <kbd>X</kbd> не подходит
          <br />
          <kbd>A</kbd> откликнулся
        </p>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="text-2xl font-medium text-black dark:text-white">
          Вакансии ({visible.length})
        </h1>
        <ImportForm onImported={handleImported} />
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSemanticHits(null);
            }}
            placeholder="Поиск: название, компания, описание"
            className="min-w-0 flex-1 rounded-lg border border-light-200 bg-transparent px-3 py-2 text-sm text-black placeholder:text-black/40 focus:outline-none dark:border-dark-200 dark:text-white dark:placeholder:text-white/40"
          />
          <button
            type="button"
            onClick={handleSemantic}
            disabled={
              semanticPending || (!semanticHits && query.trim().length < 2)
            }
            className={
              semanticHits
                ? 'rounded-lg border border-sky-600 bg-sky-600 px-3 py-2 text-sm text-white'
                : 'rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200'
            }
          >
            {semanticPending ? 'Ищу…' : semanticHits ? 'Сбросить' : 'По смыслу'}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSort(sort === 'date' ? 'match' : 'date')}
            className="rounded-lg px-3 py-2 text-sm text-black/70 hover:bg-light-200 dark:text-white/70 dark:hover:bg-dark-200"
          >
            {sort === 'date' ? 'Сначала новые' : 'Сначала подходящие'}
          </button>
          <ScoreAllButton vacancies={vacancies} />
        </div>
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

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {selected.url && (
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-sky-600 hover:underline dark:text-sky-400"
                >
                  Открыть оригинал
                </a>
              )}
              <Link
                href={askHref(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-sky-600 hover:underline dark:text-sky-400"
              >
                Спросить ИИ
              </Link>
            </div>
            <StageBlock
              stage={getState(selected.id).stage}
              nextStepAt={getState(selected.id).nextStepAt}
              onChange={(stage, nextStepAt) =>
                handleStage(selected.id, stage, nextStepAt)
              }
            />
            <CompanyBlock
              key={selected.id}
              company={selected.company}
              initial={companies[normalizeCompany(selected.company)] ?? null}
            />
            <EventLog events={events[selected.id] ?? []} />
            <MatchBlock vacancy={selected} />
            <TrustBlock vacancy={selected} />
            {selected.description && (
              <p className="mt-4 max-h-[70vh] overflow-y-auto whitespace-pre-line text-sm text-black/80 dark:text-white/80">
                {selected.description}
              </p>
            )}
            <button
              type="button"
              onClick={() => handleDelete(selected.id)}
              className="mt-4 text-sm text-red-600 hover:underline dark:text-red-400"
            >
              Удалить
            </button>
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
