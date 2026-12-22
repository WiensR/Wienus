import Link from 'next/link';
import { cn } from '@/lib/utils';
import SubmitButton from '@/modules/core/ui/SubmitButton';
import { markAllRead, refreshNews } from '@/modules/news/actions';
import FeedFilter from '@/modules/news/components/FeedFilter';
import NewsCard from '@/modules/news/components/NewsCard';
import { getFeeds, getNews, getUnreadCounts } from '@/modules/news/db/queries';
import { newsHref, parseNewsView } from '@/modules/news/newsHref';
import type { NewsView } from '@/modules/news/types';

type PageProps = {
  searchParams: Promise<{ feed?: string; view?: string }>;
};

const linkClass = 'text-sm text-sky-600 hover:underline dark:text-sky-400';

const views: { id: NewsView; title: string }[] = [
  { id: 'unread', title: 'Непрочитанные' },
  { id: 'all', title: 'Все' },
  { id: 'liked', title: 'Понравившиеся' },
  { id: 'saved', title: 'Сохранённые' },
];

const emptyText: Record<NewsView, string> = {
  unread: 'Здесь всё прочитано.',
  all: 'Здесь пока пусто.',
  liked: 'Пока ничего не понравилось.',
  saved: 'Пока ничего не сохранено.',
};

const Page = async ({ searchParams }: PageProps) => {
  const { feed: feedId, view: viewParam } = await searchParams;
  const view = parseNewsView(viewParam);
  const feeds = getFeeds();
  const news = getNews(feedId, view);

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <div className="mb-6 flex items-center gap-4">
        <h1 className="mr-auto text-2xl font-medium text-black dark:text-white">
          Новости
        </h1>
        <Link href="/news/feeds" className={linkClass}>
          Подписки ({feeds.length})
        </Link>
        <Link href="/news/digest" className={linkClass}>
          Дайджест
        </Link>
        <form action={refreshNews}>
          <SubmitButton pendingText="Обновляю…">Обновить</SubmitButton>
        </form>
      </div>

      <FeedFilter
        feeds={feeds}
        unread={getUnreadCounts()}
        activeId={feedId}
        view={view}
      />

      <nav className="mb-4 flex flex-wrap gap-2">
        {views.map(({ id, title }) => (
          <Link
            key={id}
            href={newsHref(feedId, id)}
            aria-current={id === view ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-sm',
              id === view
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-light-200 text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200',
            )}
          >
            {title}
          </Link>
        ))}
      </nav>

      <div className="mb-6 flex items-center justify-end">
        <form action={markAllRead.bind(null, feedId)}>
          <SubmitButton pendingText="Отмечаю…">Прочитать все</SubmitButton>
        </form>
      </div>

      {news.length === 0 && (
        <p className="text-sm text-black/60 dark:text-white/60">
          {feeds.length === 0
            ? 'Пока пусто. Добавь тему, сайт или канал на странице подписок.'
            : emptyText[view]}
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
