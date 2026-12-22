import Link from 'next/link';
import { refreshNews } from '@/modules/news/actions';
import FeedFilter from '@/modules/news/components/FeedFilter';
import NewsCard from '@/modules/news/components/NewsCard';
import RefreshButton from '@/modules/news/components/RefreshButton';
import { getFeeds, getNews } from '@/modules/news/db/queries';

type PageProps = {
  searchParams: Promise<{ feed?: string }>;
};

const Page = async ({ searchParams }: PageProps) => {
  const { feed: feedId } = await searchParams;
  const feeds = getFeeds();
  const news = getNews(feedId);

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <div className="mb-6 flex items-center gap-4">
        <h1 className="mr-auto text-2xl font-medium text-black dark:text-white">
          Новости
        </h1>
        <Link
          href="/news/feeds"
          className="text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          Подписки ({feeds.length})
        </Link>
        <form action={refreshNews}>
          <RefreshButton />
        </form>
      </div>

      <FeedFilter feeds={feeds} activeId={feedId} />

      {news.length === 0 && (
        <p className="text-sm text-black/60 dark:text-white/60">
          Пока пусто. Добавь сайт или канал на странице подписок.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {news.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
};

export default Page;
