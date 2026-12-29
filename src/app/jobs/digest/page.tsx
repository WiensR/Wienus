import Link from 'next/link';
import { getFreshness } from '@/modules/core/freshness';
import { getLatestJobDigest } from '@/modules/jobs/db/queries';

const Page = () => {
  const digest = getLatestJobDigest();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-brand hover:underline"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-6 text-2xl font-medium text-ink">
        Дайджест вакансий
      </h1>

      {!digest && (
        <p className="text-sm text-ink-secondary">
          Дайджеста ещё нет. Он собирается сам раз в день, когда есть новые
          вакансии с оценкой 40 и выше.
        </p>
      )}

      {digest && (
        <>
          <p className="mb-4 text-sm text-ink-secondary">
            Собран {getFreshness(digest.createdAt).label.toLowerCase()}
          </p>
          <ol className="flex flex-col gap-3">
            {digest.items.map((item, index) => (
              <li
                key={item.vacancyId}
                className="rounded-xl border border-light-200 p-4 dark:border-dark-200"
              >
                <p className="text-xs text-ink-secondary">
                  {index + 1}. {item.match}%
                </p>
                <p className="mt-1 font-medium text-ink">
                  {item.title}
                </p>
                <p className="text-sm text-ink-secondary">
                  {item.company}
                </p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm text-brand hover:underline"
                  >
                    Открыть оригинал
                  </a>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
};

export default Page;
