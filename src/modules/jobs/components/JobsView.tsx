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
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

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

const matchesFreshness = (v: Vacancy, days: number) => {
  if (days === 0) return true;
  const diff = Date.now() - Date.parse(v.publishedAt);
  return diff <= days * 24 * 60 * 60 * 1000;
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
  const [freshDays, setFreshDays] = useState(0);
  const [semanticHits, setSemanticHits] = useState<
    { id: string; score: number }[] | null
  >(null);
  const [semanticPending, startSemantic] = useTransition();
  const getState = (id: string) => states[id] ?? DEFAULT_STATE;

  const filterCounts: Record<JobFilter, number> = {
    all: vacancies.length,
    unread: vacancies.filter((v) => !getState(v.id).isRead).length,
    like: vacancies.filter((v) => getState(v.id).reaction === 'like').length,
    not_fit: vacancies.filter((v) => getState(v.id).reaction === 'not_fit')
      .length,
    active: vacancies.filter((v) => getState(v.id).stage !== 'none').length,
  };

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

  const resetFilters = () => {
    setFilter('all');
    setMinMatch(0);
    setMinTrust(0);
    setMinSalary(0);
    setFreshDays(0);
    setQuery('');
    setSemanticHits(null);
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
        matchesFreshness(v, freshDays) &&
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

  const selectClass =
    'h-9 w-full rounded-lg border border-light-200 bg-light-secondary px-3 text-sm text-black focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-secondary dark:text-white dark:focus:border-brand-hover dark:focus:ring-brand-hover';

  return (
    <div className="-mx-4 flex min-h-screen flex-col divide-y divide-light-200 lg:-mx-6 lg:flex-row lg:divide-x lg:divide-y-0 dark:divide-dark-200">
      {/* Левая колонка — фильтры */}
      <aside className="flex w-full shrink-0 flex-col justify-between gap-6 p-4 pb-6 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:overflow-y-auto lg:pb-4">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-[13px] font-medium text-black/55 dark:text-white/55">
              Статус
            </h2>
            <JobFilters
              value={filter}
              onChange={handleFilterChange}
              counts={filterCounts}
            />
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-black/55 dark:text-white/55">
                  Match ≥
                </span>
                <span className="font-mono text-[11px] tabular-nums text-brand dark:text-brand-hover">
                  {minMatch}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={minMatch}
                onChange={(e) => setMinMatch(Number(e.target.value))}
                className="w-full accent-brand dark:accent-brand-hover"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-black/55 dark:text-white/55">
                  Trust ≥
                </span>
                <span className="font-mono text-[11px] tabular-nums text-brand dark:text-brand-hover">
                  {minTrust}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={minTrust}
                onChange={(e) => setMinTrust(Number(e.target.value))}
                className="w-full accent-brand dark:accent-brand-hover"
              />
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-black/55 dark:text-white/55">
              Свежие за
            </span>
            <select
              value={freshDays}
              onChange={(e) => setFreshDays(Number(e.target.value))}
              className={selectClass}
            >
              <option value={0}>за всё время</option>
              <option value={1}>1 день</option>
              <option value={3}>3 дня</option>
              <option value={7}>7 дней</option>
              <option value={30}>30 дней</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-black/55 dark:text-white/55">
                Зарплата от
              </span>
              <span className="font-mono text-[11px] tabular-nums text-brand dark:text-brand-hover">
                {minSalary === 0
                  ? '0'
                  : `${Math.round(minSalary / 1000)} тыс.`}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={300000}
              step={50000}
              value={minSalary}
              onChange={(e) => setMinSalary(Number(e.target.value))}
              className="w-full accent-brand dark:accent-brand-hover"
            />
          </label>

          <nav className="flex flex-col gap-1.5 border-t border-light-200 pt-4 dark:border-dark-200">
            {[
              { href: '/jobs/profile', label: 'Мой профиль' },
              { href: '/jobs/sources', label: 'Источники', badge: dueSources },
              { href: '/jobs/digest', label: 'Дайджест' },
              { href: '/jobs/stats', label: 'Статистика' },
              { href: '/jobs/market', label: 'Рынок' },
              { href: '/jobs/companies', label: 'Компании' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-[13px] text-black/60 transition-colors duration-100 hover:bg-light-raised hover:text-black dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white"
              >
                {item.label}
                {!!item.badge && (
                  <span className="rounded-full bg-accent-tintDark px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-accent-onTintDark">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="text-left text-xs text-black/40 transition-colors duration-100 hover:text-black dark:text-white/40 dark:hover:text-white"
        >
          Сбросить фильтры
        </button>
      </aside>

      {/* Центральная колонка — список */}
      <section className="flex min-w-0 flex-1 flex-col gap-4 p-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[20px] font-semibold leading-7 tabular-nums text-black dark:text-white">
            {visible.length} {plural(visible.length)}
          </h1>
          <select
            aria-label="Сортировка"
            value={sort}
            onChange={(e) => setSort(e.target.value as 'date' | 'match')}
            className="h-8 rounded-lg border border-light-200 bg-light-secondary pl-3 pr-8 text-[13px] text-black focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-secondary dark:text-white"
          >
            <option value="date">Сначала новые</option>
            <option value="match">Сначала подходящие</option>
          </select>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/35 dark:text-white/35"
            />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSemanticHits(null);
              }}
              placeholder="Поиск: название, компания, описание"
              className="h-9 w-full rounded-lg border border-light-200 bg-light-secondary pl-9 pr-3 text-sm text-black placeholder:text-black/40 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-secondary dark:text-white dark:placeholder:text-white/40 dark:focus:border-brand-hover dark:focus:ring-brand-hover"
            />
          </div>
          <button
            type="button"
            onClick={handleSemantic}
            disabled={
              semanticPending || (!semanticHits && query.trim().length < 2)
            }
            className={cn(
              'h-9 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-100 disabled:opacity-50',
              semanticHits
                ? 'border-brand bg-brand text-white dark:text-dark-primary'
                : 'border-light-200 text-black/70 hover:bg-light-raised dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-raised',
            )}
          >
            {semanticPending ? 'Ищу…' : semanticHits ? 'Сбросить' : 'По смыслу'}
          </button>
          <ScoreAllButton vacancies={vacancies} />
        </div>

        <ImportForm onImported={handleImported} />

        <div className="flex flex-col gap-3">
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
            <p className="py-16 text-center text-sm text-black/45 dark:text-white/45">
              Здесь пока пусто
            </p>
          )}
        </div>
      </section>

      {/* Правая колонка — детали */}
      <aside className="hidden shrink-0 flex-col justify-between lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-hidden lg:w-[440px] xl:w-[640px] 2xl:w-[760px]">
        {selected ? (
          <>
            <div className="flex flex-col gap-5 overflow-y-auto p-5">
              <header className="flex flex-col gap-2">
                <h2 className="text-balance text-[18px] font-semibold leading-6 text-black dark:text-white">
                  {selected.title}
                </h2>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-black/60 dark:text-white/60">
                    {selected.company}
                  </span>
                  {selected.url && (
                    <a
                      href={selected.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
                    >
                      оригинал ↗
                    </a>
                  )}
                </div>
                <div className="rounded-lg border border-light-200 bg-light-secondary px-3 py-2 text-sm tabular-nums text-black dark:border-dark-200 dark:bg-dark-secondary dark:text-white">
                  {[
                    selected.salaryFrom || selected.salaryTo
                      ? `${
                          selected.salaryFrom
                            ? selected.salaryFrom.toLocaleString('ru-RU')
                            : '?'
                        } – ${
                          selected.salaryTo
                            ? selected.salaryTo.toLocaleString('ru-RU')
                            : '?'
                        } ${selected.currency}`
                      : 'Вилка не указана',
                    selected.source,
                  ].join(' · ')}
                </div>
              </header>

              <MatchBlock vacancy={selected} />
              <TrustBlock vacancy={selected} />

              {selected.description && (
                <section className="flex flex-col gap-2">
                  <h3 className="text-[13px] font-medium text-black dark:text-white">
                    Описание
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-6 text-black/60 text-pretty dark:text-white/60">
                    {selected.description}
                  </p>
                </section>
              )}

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

              <button
                type="button"
                onClick={() => handleDelete(selected.id)}
                className="self-start text-xs text-black/35 transition-colors duration-100 hover:text-red-500 dark:text-white/35 dark:hover:text-red-400"
              >
                Удалить
              </button>
            </div>

            <footer className="flex flex-col gap-3 border-t border-light-200 bg-light-secondary p-4 dark:border-dark-200 dark:bg-dark-secondary">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleStage(
                      selected.id,
                      'applied',
                      getState(selected.id).nextStepAt,
                    )
                  }
                  className="h-9 flex-1 rounded-lg bg-accent px-3 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-accent/90"
                >
                  Откликнулся
                </button>
                <button
                  type="button"
                  onClick={() => handleReact(selected.id, 'like')}
                  className={cn(
                    'h-9 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-100',
                    getState(selected.id).reaction === 'like'
                      ? 'border-brand text-brand dark:border-brand-hover dark:text-brand-hover'
                      : 'border-light-200 text-black/80 hover:bg-light-raised dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-raised',
                  )}
                >
                  Лайк
                </button>
                <button
                  type="button"
                  onClick={() => handleReact(selected.id, 'not_fit')}
                  className={cn(
                    'h-9 rounded-lg border px-3 text-[13px] font-medium transition-colors duration-100',
                    getState(selected.id).reaction === 'not_fit'
                      ? 'border-red-500 text-red-500 dark:border-red-400 dark:text-red-400'
                      : 'border-light-200 text-black/60 hover:bg-light-raised dark:border-dark-200 dark:text-white/60 dark:hover:bg-dark-raised',
                  )}
                >
                  Не подходит
                </button>
              </div>
              <Link
                href={askHref(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit text-[13px] font-medium text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
              >
                Спросить ИИ про вакансию
              </Link>
              <p className="text-xs text-black/40 dark:text-white/40">
                j/k — переход, l — лайк, x — не подходит, a — откликнулся
              </p>
            </footer>
          </>
        ) : (
          <p className="p-5 text-sm text-black/45 dark:text-white/45">
            Выбери вакансию из списка
          </p>
        )}
      </aside>
    </div>
  );
};

const plural = (n: number) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'вакансия';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
    return 'вакансии';
  return 'вакансий';
};

export default JobsView;
