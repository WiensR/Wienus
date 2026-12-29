import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getProfile } from '@/modules/jobs/db/queries';
import { findCompanies } from '@/modules/jobs/company/findCompanies';
import SaveLeadButton from '@/modules/jobs/components/SaveLeadButton';
import LeadItem from '@/modules/jobs/components/LeadItem';
import { getLeads } from '@/modules/jobs/company/queries';

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

const Page = async ({ searchParams }: PageProps) => {
  const { q } = await searchParams;
  const query = q?.trim() ?? '';
  const skills = getProfile().skills;
  const saved = getLeads();
  const found = query ? await findCompanies(query) : [];

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-brand hover:underline"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-2 text-2xl font-medium text-ink">
        Компании
      </h1>
      <p className="mb-6 text-sm text-ink-secondary">
        Поиск компаний, где может быть твой стек, — чтобы написать им самим,
        даже если вакансии на hh нет. Чем точнее запрос, тем полезнее выдача.
      </p>

      <form method="get" action="/jobs/companies" className="mb-4 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Например: Vue TypeScript product-компания"
          className="min-w-0 flex-1 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 text-sm text-ink dark:border-dark-200 dark:bg-dark-secondary"
        />
        <button
          type="submit"
          className="rounded-lg border border-light-200 px-3 py-2 text-sm text-ink hover:bg-light-raised dark:border-dark-200 dark:hover:bg-dark-raised"
        >
          Найти
        </button>
      </form>

      {skills.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {skills.slice(0, 6).map((skill) => (
            <Link
              key={skill}
              href={`/jobs/companies?q=${encodeURIComponent(skill)}`}
              className={cn(
                'rounded-full border px-3 py-1 text-sm',
                query.toLowerCase() === skill.toLowerCase()
                  ? 'border-brand bg-brand text-brand-fg'
                  : 'border-light-200 text-ink hover:bg-light-raised dark:border-dark-200 dark:hover:bg-dark-raised',
              )}
            >
              {skill}
            </Link>
          ))}
        </div>
      )}

      {saved.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-2 font-medium text-ink">
            Сохранённые ({saved.length})
          </h2>
          <ul className="flex flex-col gap-2">
            {saved.map((lead) => (
              <LeadItem key={lead.id} lead={lead} />
            ))}
          </ul>
        </section>
      )}

      {query && (
        <>
          <h2 className="mb-2 font-medium text-ink">
            Найденные компании
          </h2>
          {found.length === 0 ? (
            <p className="text-sm text-ink-secondary">
              Ничего не нашлось. Попробуй короче или добавь стек словами.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {found.map((lead) => (
                <li
                  key={lead.url}
                  className="rounded-xl border border-light-200 p-3 dark:border-dark-200"
                >
                  <p className="text-sm font-medium text-ink">
                    {lead.source}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {lead.title}
                  </p>
                  {lead.snippet && (
                    <p className="mt-1 text-sm text-ink">
                      {lead.snippet}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href={lead.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-brand hover:underline"
                    >
                      Открыть
                    </a>
                    <SaveLeadButton lead={lead} query={query} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default Page;
