import Link from 'next/link';
import { getFreshness } from '@/modules/core/freshness';
import DigestButton from '@/modules/news/components/DigestButton';
import { getLatestDigest, getNewsSettings } from '@/modules/news/db/queries';
import DigestAuto from '@/modules/news/components/DigestAuto';

const digest = getLatestDigest();
const { digestModel } = getNewsSettings();

const Page = () => {
  const digest = getLatestDigest();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/news"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← К новостям
      </Link>
      <div className="mt-2 mb-6 flex items-center gap-4">
        <h1 className="mr-auto text-2xl font-medium text-black dark:text-white">
          Дайджест
        </h1>
        <DigestButton />
        <DigestAuto initialEnabled={digestModel !== null} />
      </div>

      {!digest && (
        <p className="text-sm text-black/60 dark:text-white/60">
          Дайджеста ещё нет. Нажми «Собрать дайджест».
        </p>
      )}

      {digest && (
        <>
          <p className="mb-4 text-sm text-black/50 dark:text-white/50">
            Собран {getFreshness(digest.createdAt).label.toLowerCase()}
          </p>
          <ol className="flex flex-col gap-3">
            {digest.items.map((item, index) => (
              <li
                key={item.itemId}
                className="rounded-xl border border-light-200 p-4 dark:border-dark-200"
              >
                <p className="text-xs text-black/50 dark:text-white/50">
                  {index + 1}. {item.feedTitle}
                </p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block break-words font-medium text-black hover:underline dark:text-white"
                >
                  {item.title}
                </a>
                <p className="mt-1 text-sm text-black/70 dark:text-white/70">
                  {item.note}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
};

export default Page;
