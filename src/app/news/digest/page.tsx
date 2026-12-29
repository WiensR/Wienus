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
    <div className="mx-auto w-full max-w-[760px] pt-6 pb-24">
      <Link
        href="/news"
        className="text-[13px] text-brand transition-colors duration-100 hover:text-brand-hover"
      >
        ← К новостям
      </Link>
      <div className="mt-2 mb-6 flex items-center gap-4">
        <h1 className="mr-auto text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">
          Дайджест
        </h1>
        <DigestButton />
        <DigestAuto initialEnabled={digestModel !== null} />
      </div>

      {!digest && (
        <p className="text-sm text-ink-secondary">
          Дайджеста ещё нет. Нажми «Собрать дайджест».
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
                key={item.itemId}
                className="rounded-xl border border-light-200 bg-light-secondary p-4 transition-colors duration-100 hover:border-brand/60 dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand/60"
              >
                <p className="text-xs text-ink-secondary">
                  {index + 1}. {item.feedTitle}
                </p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block break-words text-[15px] font-semibold leading-6 text-ink transition-colors duration-100 hover:text-brand"
                >
                  {item.title}
                </a>
                <p className="mt-1 text-sm text-ink">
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
