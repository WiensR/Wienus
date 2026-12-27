import Link from 'next/link';
import { ArrowLeft, ExternalLink, Globe2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ResearchForm from '@/modules/research/components/ResearchForm';
import ResearchPoller from '@/modules/research/components/ResearchPoller';
import { getReport, getReports } from '@/modules/research/db/queries';
import ResearchDeleteButton from '@/modules/research/components/ResearchDeleteButton';
import TermText from '@/modules/glossary/components/TermText';

type PageProps = {
  searchParams: Promise<{ id?: string }>;
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const MODE_LABEL: Record<string, string> = {
  quality: 'Глубокий',
  balanced: 'Быстрый',
};

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const Page = async ({ searchParams }: PageProps) => {
  const { id } = await searchParams;
  const reports = getReports();
  const active = id ? getReport(id) : (reports[0] ?? null);

  return (
    <div className="mx-auto w-full max-w-[760px] px-0 pb-24 pt-6 lg:pb-10">
      <header className="flex flex-col gap-2">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          На главную
        </Link>
        <h1 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-black dark:text-white">
          Исследования
        </h1>
        <p className="text-sm leading-6 text-black/50 text-pretty dark:text-white/50">
          Глубокий отчёт по вопросу: агент сам ищет, скрапит страницы и пишет
          развёрнутый отчёт со ссылками. Занимает от нескольких минут.
        </p>
      </header>

      <div className="mt-6">
        <ResearchForm />
      </div>

      {reports.length > 0 && (
        <nav
          className="mt-6 flex flex-wrap items-center gap-2"
          aria-label="История исследований"
        >
          {reports.map((report) => {
            const isActive = report.id === active?.id;
            const isRunning = report.status === 'running';
            return (
              <Link
                key={report.id}
                href={'/research?id=' + report.id}
                className={cn(
                  'inline-flex h-8 max-w-[280px] items-center gap-2 rounded-full border px-3 text-[13px] transition-colors duration-100',
                  isActive
                    ? 'border-brand bg-brand text-white dark:border-brand dark:text-dark-primary'
                    : 'border-light-200 bg-light-secondary text-black/60 hover:border-brand hover:text-black dark:border-dark-200 dark:bg-dark-secondary dark:text-white/60 dark:hover:border-brand-hover dark:hover:text-white',
                )}
              >
                {isRunning && !isActive && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-accent"
                  />
                )}
                <span className="truncate">
                  {capitalize(report.question).slice(0, 40)}
                </span>
                {isRunning && isActive && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      )}

      {active && (
        <section className="mt-6 flex flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h2 className="text-balance text-[18px] font-semibold leading-7 text-black dark:text-white">
              {capitalize(active.question)}
            </h2>
            <p className="font-mono text-[11px] tabular-nums text-black/45 dark:text-white/45">
              {active.createdAt.slice(0, 16).replace('T', ' ')} ·{' '}
              {MODE_LABEL[active.mode] ?? active.mode}
              {active.sources.length > 0 &&
                ' · ' + active.sources.length + ' источников'}
            </p>
          </header>

          {active.status === 'running' && (
            <>
              <ResearchPoller />
              <div className="flex flex-col gap-2 rounded-xl border border-light-200 bg-light-secondary p-4 dark:border-dark-200 dark:bg-dark-secondary">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-black dark:text-white">
                    Поиск → Чтение страниц →{' '}
                    <span className="text-accent dark:text-accent-onTintDark">
                      Синтез
                    </span>{' '}
                    → Отчёт
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-200 dark:bg-dark-300">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
                </div>
                <p className="text-xs text-black/45 dark:text-white/45">
                  Идёт исследование… отчёт появится здесь сам.
                </p>
              </div>
            </>
          )}

          {active.status === 'error' && (
            <p className="text-sm text-red-500 dark:text-red-400">
              {active.error ?? 'Не получилось'}
            </p>
          )}

          {active.status === 'done' && (
            <article className="flex flex-col gap-4 border-t border-light-200 pt-5 dark:border-dark-200">
              <div className="whitespace-pre-wrap text-[15px] leading-[1.7] text-black/80 selection:bg-brand/25 text-pretty dark:text-white/80">
                <TermText report={active.report} />
              </div>

              {active.sources.length > 0 && (
                <section className="flex flex-col gap-3 border-t border-light-200 pt-5 dark:border-dark-200">
                  <h3 className="text-[15px] font-semibold text-black dark:text-white">
                    Источники
                  </h3>
                  <ol className="flex flex-col gap-2">
                    {active.sources.map((source, i) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 transition-colors duration-100 hover:border-brand dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand-hover"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="shrink-0 font-mono text-[11px] tabular-nums text-black/40 dark:text-white/40">
                              {i + 1}.
                            </span>
                            <Globe2
                              size={15}
                              strokeWidth={1.5}
                              className="shrink-0 text-black/40 dark:text-white/40"
                            />
                            <span className="truncate text-sm text-black dark:text-white">
                              {source.title || host(source.url)}
                            </span>
                            <span className="hidden shrink-0 text-xs text-black/45 sm:inline dark:text-white/45">
                              {host(source.url)}
                            </span>
                          </span>
                          <ExternalLink
                            size={15}
                            strokeWidth={1.5}
                            className="shrink-0 text-brand dark:text-brand-hover"
                          />
                        </a>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
            </article>
          )}

          <div className="flex justify-end">
            <ResearchDeleteButton id={active.id} />
          </div>
        </section>
      )}
    </div>
  );
};

export default Page;
