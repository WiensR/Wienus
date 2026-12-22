import Link from 'next/link';
import { cn } from '@/lib/utils';
import SubmitButton from '@/modules/core/ui/SubmitButton';
import { markAllRead, refreshNews } from '@/modules/news/actions';
import FeedFilter from '@/modules/news/components/FeedFilter';
import NewsCard from '@/modules/news/components/NewsCard';
import { newsHref, parseNewsView } from '@/modules/news/newsHref';
import type { NewsView } from '@/modules/news/types';
import RankButton from '@/modules/news/components/RankButton';
import EmbedAuto from '@/modules/news/components/EmbedAuto';
import {
  getFeeds,
  getNews,
  getNewsSettings,
  getUnreadCounts,
} from '@/modules/news/db/queries';

type PageProps = {
  searchParams: Promise<{ feed?: string; view?: string; q?: string }>;
};
const { embedModel } = getNewsSettings();

const linkClass = 'text-sm text-sky-600 hover:underline dark:text-sky-400';

const views: { id: NewsView; title: string }[] = [
  { id: 'unread', title: 'Непрочитанные' },
  { id: 'all', title: 'Все' },
  { id: 'liked', title: 'Понравившиеся' },
  { id: 'saved', title: 'Сохранённые' },
  { id: 'ranked', title: 'По интересам' },
];

const emptyText: Record<NewsView, string> = {
  unread: 'Здесь всё прочитано.',
  all: 'Здесь пока пусто.',
  liked: 'Пока ничего не понравилось.',
  saved: 'Пока ничего не сохранено.',
  ranked: 'Пока нечего показать. Нажми «Подобрать по интересам».',
};

const Page = async ({ searchParams }: PageProps) => {
  const { feed: feedId, view: viewParam, q } = await searchParams;
  const view = parseNewsView(viewParam);
  const query = q?.trim() ?? '';
  const feeds = getFeeds();
  const news = getNews(feedId, view, query);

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
        query={query}
      />

      <nav className="mb-4 flex flex-wrap gap-2">
        {views.map(({ id, title }) => (
          <Link
            key={id}
            href={newsHref({ feedId, view: id, query })}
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

      <div className="mb-6 flex items-center justify-end gap-2">
        <RankButton />
        <form action={markAllRead.bind(null, feedId)}>
          <SubmitButton pendingText="Отмечаю…">Прочитать все</SubmitButton>
        </form>
      </div>

      <div className="mb-4">
        <EmbedAuto initialEnabled={embedModel !== null} />
      </div>

      <form method="get" action="/news" className="mb-4 flex gap-2">
        {feedId && <input type="hidden" name="feed" value={feedId} />}
        {view !== 'unread' && <input type="hidden" name="view" value={view} />}
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Поиск по заголовку и тексту"
          className="min-w-0 flex-1 rounded-lg border border-light-200 px-3 py-2 text-sm bg-white dark:border-dark-200 dark:bg-dark-200 dark:text-white"
        />
        <SubmitButton pendingText="Ищу…">Найти</SubmitButton>
      </form>

      {news.length === 0 && (
        <p className="text-sm text-black/60 dark:text-white/60">
          {query
            ? `По запросу «${query}» ничего не нашлось.`
            : feeds.length === 0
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
