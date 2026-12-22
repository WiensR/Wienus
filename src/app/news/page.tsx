import Link from 'next/link';
import SubmitButton from '@/modules/core/ui/SubmitButton';
import { markAllRead, refreshNews } from '@/modules/news/actions';
import FeedFilter from '@/modules/news/components/FeedFilter';
import NewsCard from '@/modules/news/components/NewsCard';
import { getFeeds, getNews, getUnreadCounts } from '@/modules/news/db/queries';
import { newsHref } from '@/modules/news/newsHref';

type PageProps = {
  searchParams: Promise<{ feed?: string; view?: string }>;
};

const linkClass = 'text-sm text-sky-600 hover:underline dark:text-sky-400';

const Page = async ({ searchParams }: PageProps) => {
  const { feed: feedId, view } = await searchParams;
  const showAll = view === 'all';
  const feeds = getFeeds();
  const news = getNews(feedId, showAll);

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <div className="mb-6 flex items-center gap-4">
        <h1 className="mr-auto text-2xl font-medium text-black dark:text-white">
          Новости
        </h1>
        <Link href="/news/feeds" className={linkClass}>
          Подписки ({feeds.length})
        </Link>
        <form action={refreshNews}>
          <SubmitButton pendingText="Обновляю…">Обновить</SubmitButton>
        </form>
      </div>

      <FeedFilter
        feeds={feeds}
        unread={getUnreadCounts()}
        activeId={feedId}
        showAll={showAll}
      />

      <div className="mb-6 flex items-center justify-between gap-4">
        <Link href={newsHref(feedId, !showAll)} className={linkClass}>
          {showAll ? 'Только непрочитанные' : 'Показать и прочитанные'}
        </Link>
        <form action={markAllRead.bind(null, feedId)}>
          <SubmitButton pendingText="Отмечаю…">Прочитать все</SubmitButton>
        </form>
      </div>

      {news.length === 0 && (
        <p className="text-sm text-black/60 dark:text-white/60">
          {feeds.length === 0
            ? 'Пока пусто. Добавь тему, сайт или канал на странице подписок.'
            : 'Здесь всё прочитано.'}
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
