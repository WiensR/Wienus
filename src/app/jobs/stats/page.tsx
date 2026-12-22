import Link from 'next/link';
import { stageLabels, jobStages } from '@/modules/jobs/types';
import {
  getDailyCounts,
  getMatchValues,
  getSalaryValues,
  getSourceCounts,
  getStageCounts,
} from '@/modules/jobs/db/stats';
import { getProfile } from '@/modules/jobs/db/queries';
import { cn } from '@/lib/utils';

const salaryMid = (from: number | null, to: number | null): number | null => {
  const a = from && from > 0 ? from : null;
  const b = to && to > 0 ? to : null;
  if (a === null && b === null) return null;
  if (a !== null && b !== null) return Math.round((a + b) / 2);
  return a ?? b;
};

const quantile = (sorted: number[], p: number) =>
  sorted[Math.round((sorted.length - 1) * p)];

const money = (value: number, currency: string) =>
  `${new Intl.NumberFormat('ru-RU').format(value)} ${currency}`;

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

const DAYS = 30;

const barWidth = (value: number, max: number) =>
  `${max > 0 ? (value / max) * 100 : 0}%`;

const Bar = ({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) => (
  <div className="flex items-center gap-3 text-sm">
    <span className="w-28 shrink-0 truncate text-black/70 dark:text-white/70">
      {label}
    </span>
    <div className="h-2 flex-1 rounded bg-light-200 dark:bg-dark-200">
      <div
        className="h-2 rounded bg-sky-600 dark:bg-sky-400"
        style={{ width: barWidth(value, max) }}
      />
    </div>
    <span className="w-8 text-right tabular-nums text-black/60 dark:text-white/60">
      {value}
    </span>
  </div>
);

const Page = async ({ searchParams }: PageProps) => {
  const { q } = await searchParams;
  const query = q?.trim() ?? '';
  const since = new Date(Date.now() - (DAYS - 1) * 86400000)
    .toISOString()
    .slice(0, 10);

  const daily = getDailyCounts(since, query);
  const map = new Map(daily.map((row) => [row.day, row.total]));
  const series = Array.from({ length: DAYS }, (_, i) => {
    const day = new Date(Date.now() - (DAYS - 1 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    return { day, total: map.get(day) ?? 0 };
  });
  const maxDaily = Math.max(...series.map((s) => s.total), 1);

  const matches = getMatchValues(query);
  const buckets = [
    { label: '70 и выше', total: 0 },
    { label: '40–69', total: 0 },
    { label: 'ниже 40', total: 0 },
    { label: 'не оценены', total: 0 },
  ];
  for (const { match } of matches) {
    if (match === null) buckets[3].total++;
    else if (match >= 70) buckets[0].total++;
    else if (match >= 40) buckets[1].total++;
    else buckets[2].total++;
  }
  const maxBucket = Math.max(...buckets.map((b) => b.total), 1);

  const sources = getSourceCounts(query);
  const maxSource = Math.max(...sources.map((s) => s.total), 1);

  const stageRows = new Map(
    getStageCounts(query).map((r) => [r.stage, r.total]),
  );
  const stages = jobStages
    .map((stage) => ({ stage, total: stageRows.get(stage) ?? 0 }))
    .filter((s) => s.total > 0);
  const maxStage = Math.max(...stages.map((s) => s.total), 1);

  const salaryGroups = new Map<string, number[]>();
  for (const row of getSalaryValues(query)) {
    const mid = salaryMid(row.salaryFrom, row.salaryTo);
    if (mid === null) continue;
    salaryGroups.set(row.currency, [
      ...(salaryGroups.get(row.currency) ?? []),
      mid,
    ]);
  }
  const salaries = [...salaryGroups.entries()]
    .map(([currency, values]) => {
      const sorted = [...values].sort((a, b) => a - b);
      return {
        currency,
        count: sorted.length,
        median: quantile(sorted, 0.5),
        low: quantile(sorted, 0.25),
        high: quantile(sorted, 0.75),
      };
    })
    .sort((a, b) => b.count - a.count);

  const profile = getProfile();
  const rub = salaries.find((s) => s.currency === 'RUB');
  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-4 text-2xl font-medium text-black dark:text-white">
        Статистика вакансий
      </h1>

      <form method="get" action="/jobs/stats" className="mb-6 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Специальность, например frontend"
          className="min-w-0 flex-1 rounded-lg border border-light-200 bg-white px-3 py-2 text-sm dark:border-dark-200 dark:bg-dark-200 dark:text-white"
        />
        <button
          type="submit"
          className="rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
        >
          Показать
        </button>
      </form>

      {profile.skills.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Link
            href="/jobs/stats"
            className={cn(
              'rounded-full border px-3 py-1 text-sm',
              query === ''
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
            )}
          >
            Все
          </Link>
          {profile.skills.slice(0, 6).map((skill) => (
            <Link
              key={skill}
              href={`/jobs/stats?q=${encodeURIComponent(skill)}`}
              className={cn(
                'rounded-full border px-3 py-1 text-sm',
                query.toLowerCase() === skill.toLowerCase()
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
              )}
            >
              {skill}
            </Link>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
        Вакансии по дням (30 дней, всего{' '}
        {series.reduce((s, d) => s + d.total, 0)})
      </h2>
      <div className="mb-8 flex h-32 items-end gap-1">
        {series.map(({ day, total }) => (
          <div
            key={day}
            title={`${day}: ${total}`}
            className="flex-1 rounded-t bg-sky-600/80 dark:bg-sky-400/80"
            style={{ height: barWidth(total, maxDaily) }}
          />
        ))}
      </div>

      <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
        Соответствие
      </h2>
      <div className="mb-8 flex flex-col gap-2">
        {buckets.map((b) => (
          <Bar key={b.label} label={b.label} value={b.total} max={maxBucket} />
        ))}
      </div>

      <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
        Источники
      </h2>
      <div className="mb-8 flex flex-col gap-2">
        {sources.map((s) => (
          <Bar
            key={s.source}
            label={s.source}
            value={s.total}
            max={maxSource}
          />
        ))}
      </div>

      {stages.length > 0 && (
        <>
          <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
            Воронка
          </h2>
          <div className="flex flex-col gap-2">
            {stages.map((s) => (
              <Bar
                key={s.stage}
                label={stageLabels[s.stage]}
                value={s.total}
                max={maxStage}
              />
            ))}
          </div>
        </>
      )}

      {salaries.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 text-sm font-medium text-black/70 dark:text-white/70">
            Зарплаты (медиана вилок)
          </h2>
          <div className="flex flex-col gap-2">
            {salaries.map((s) => (
              <div
                key={s.currency}
                className="flex items-baseline gap-3 text-sm"
              >
                <span className="font-medium text-black dark:text-white">
                  {money(s.median, s.currency)}
                </span>
                <span className="text-black/60 dark:text-white/60">
                  {money(s.low, s.currency)} — {money(s.high, s.currency)}
                </span>
                <span className="ml-auto text-xs text-black/50 dark:text-white/50">
                  {s.count} вакансий с вилкой
                </span>
              </div>
            ))}
          </div>

          {profile.salaryFrom && rub && (
            <p className="mt-3 text-sm text-black/60 dark:text-white/60">
              Твой ориентир — {money(profile.salaryFrom, 'RUB')}. Медиана по RUB
              — {money(rub.median, 'RUB')} (
              {profile.salaryFrom >= rub.median ? 'выше на ' : 'ниже на '}
              {Math.abs(
                Math.round(
                  ((profile.salaryFrom - rub.median) / rub.median) * 100,
                ),
              )}
              %).
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default Page;
