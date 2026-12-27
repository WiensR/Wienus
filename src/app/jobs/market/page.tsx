import Link from 'next/link';
import { cn } from '@/lib/utils';
import WatchForm from '@/modules/jobs/components/WatchForm';
import { getSnapshots, getWatches } from '@/modules/jobs/market/queries';
import { marketSources } from '@/modules/jobs/market/sources';

type PageProps = {
  searchParams: Promise<{ id?: string }>;
};

const DAYS = 30;

const lastDays = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    new Date(Date.now() - (n - 1 - i) * 86400000).toISOString().slice(0, 10),
  );

const max = (values: number[]) => Math.max(...values, 1);

const Bar = ({
  label,
  value,
  peak,
}: {
  label: string;
  value: number;
  peak: number;
}) => (
  <div className="flex items-center gap-3 text-sm">
    <span className="w-20 shrink-0 text-black/60 dark:text-white/60">
      {label}
    </span>
    <div className="h-2 flex-1 rounded bg-light-200 dark:bg-dark-200">
      <div
        className="h-2 rounded bg-brand dark:bg-brand-hover"
        style={{ width: `${(value / peak) * 100}%` }}
      />
    </div>
    <span className="w-10 text-right tabular-nums text-black/70 dark:text-white/70">
      {value}
    </span>
  </div>
);

const Page = async ({ searchParams }: PageProps) => {
  const { id } = await searchParams;
  const watches = getWatches();
  const active = watches.find((w) => w.id === id) ?? watches[0];
  const snapshots = active ? getSnapshots(active.id) : [];

  const days = lastDays(DAYS);

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-brand hover:underline dark:text-brand-hover"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-2 text-2xl font-medium text-black dark:text-white">
        Рынок вакансий
      </h1>
      <p className="mb-6 text-sm text-black/50 dark:text-white/50">
        Счётчики вакансий по профессии из открытых источников. Одна точка в
        день, поэтому первые недели график короткий.
      </p>

      <WatchForm />

      {watches.length > 0 && (
        <nav className="my-4 flex flex-wrap gap-2">
          {watches.map((watch) => (
            <Link
              key={watch.id}
              href={`/jobs/market?id=${watch.id}`}
              className={cn(
                'rounded-full border px-3 py-1 text-sm',
                watch.id === active?.id
                  ? 'border-brand bg-brand text-white'
                  : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
              )}
            >
              {watch.label}
            </Link>
          ))}
        </nav>
      )}

      {!active && (
        <p className="text-sm text-black/60 dark:text-white/60">
          Пока ничего не отслеживается. Добавь профессию выше.
        </p>
      )}

      {active &&
        marketSources.map((source) => {
          const series = days.map((day) => ({
            day,
            total:
              snapshots.find((s) => s.source === source.id && s.day === day)
                ?.total ?? null,
          }));
          const values = series.map((s) => s.total ?? 0);
          const peak = max(values);

          const monthly = new Map<string, number[]>();
          for (const snapshot of snapshots) {
            if (snapshot.source !== source.id) continue;
            const month = snapshot.day.slice(0, 7);
            monthly.set(month, [...(monthly.get(month) ?? []), snapshot.total]);
          }
          const months = [...monthly.entries()].map(([month, list]) => ({
            month,
            avg: Math.round(list.reduce((a, b) => a + b, 0) / list.length),
          }));
          const monthPeak = max(months.map((m) => m.avg));

          const last = [...series].reverse().find((s) => s.total !== null);

          return (
            <section
              key={source.id}
              className="mb-8 rounded-xl border border-light-200 p-4 dark:border-dark-200"
            >
              <h2 className="font-medium text-black dark:text-white">
                {source.title}
              </h2>
              <p className="text-sm text-black/60 dark:text-white/60">
                {last
                  ? `${last.total} вакансий (${last.day})`
                  : 'данных пока нет'}
              </p>

              <div className="mt-4 flex h-24 items-end gap-1">
                {series.map(({ day, total }) => (
                  <div
                    key={day}
                    title={`${day}: ${total ?? '—'}`}
                    className={cn(
                      'flex-1 rounded-t',
                      total === null
                        ? 'bg-light-200 dark:bg-dark-200'
                        : 'bg-brand/80 dark:bg-brand-hover/80',
                    )}
                    style={{ height: `${((total ?? 0) / peak) * 100}%` }}
                  />
                ))}
              </div>

              {months.length > 0 && (
                <div className="mt-4 flex flex-col gap-2">
                  {months.map(({ month, avg }) => (
                    <Bar
                      key={month}
                      label={month}
                      value={avg}
                      peak={monthPeak}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}

      <p className="mt-8 text-xs text-black/40 dark:text-white/40">
        Источники: открытые данные «Работа в России» (trudvsem.ru) и Remotive
        (remotive.com).
      </p>
    </div>
  );
};

export default Page;
