import Link from 'next/link';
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

const Page = async ({ searchParams }: PageProps) => {
  const { id } = await searchParams;
  const reports = getReports();
  const active = id ? getReport(id) : (reports[0] ?? null);

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← На главную
      </Link>
      <h1 className="mt-2 mb-2 text-2xl font-medium text-black dark:text-white">
        Исследования
      </h1>
      <p className="mb-6 text-sm text-black/50 dark:text-white/50">
        Глубокий отчёт по вопросу: агент сам ищет, скрапит страницы и пишет
        развёрнутый отчёт со ссылками. Занимает от нескольких минут.
      </p>

      <ResearchForm />

      {reports.length > 0 && (
        <nav className="my-4 flex flex-wrap gap-2">
          {reports.map((report) => (
            <Link
              key={report.id}
              href={`/research?id=${report.id}`}
              className={cn(
                'max-w-full truncate rounded-full border px-3 py-1 text-sm',
                report.id === active?.id
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
              )}
            >
              {capitalize(report.question).slice(0, 40)}
              {report.status === 'running' && ' …'}
            </Link>
          ))}
        </nav>
      )}

      {active && (
        <section className="mt-6">
          <h2 className="mb-1 text-lg font-medium text-black dark:text-white">
            {capitalize(active.question)}
          </h2>
          <p className="mb-4 text-xs text-black/50 dark:text-white/50">
            {active.createdAt.slice(0, 16).replace('T', ' ')} ·{' '}
            {active.mode === 'quality' ? 'Глубокий' : 'Быстрый'}
          </p>

          {active.status === 'running' && (
            <>
              <ResearchPoller />
              <p className="text-sm text-black/60 dark:text-white/60">
                Идёт исследование… отчёт появится здесь сам.
              </p>
            </>
          )}

          {active.status === 'error' && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {active.error ?? 'Не получилось'}
            </p>
          )}

          {active.status === 'done' && (
            <>
              <article className="whitespace-pre-wrap text-sm leading-7 text-black/80 selection:bg-orange-300/60 dark:text-white/80 dark:selection:bg-orange-400/30">
                <TermText report={active.report} />
              </article>

              {active.sources.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2 text-sm font-medium text-black/70 dark:text-white/70">
                    Источники
                  </h3>
                  <ol className="flex list-decimal flex-col gap-1 pl-5">
                    {active.sources.map((source, i) => (
                      <li key={source.url} className="text-sm">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-600 hover:underline dark:text-sky-400"
                        >
                          {source.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
          <div className="mt-6">
            <ResearchDeleteButton id={active.id} />
          </div>
        </section>
      )}
    </div>
  );
};

export default Page;
