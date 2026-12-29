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
  getLatestDigest,
  getNews,
  getNewsSettings,
  getUnreadCounts,
} from '@/modules/news/db/queries';
import { RefreshCw, Search } from 'lucide-react';

type PageProps = {
  searchParams: Promise<{ feed?: string; view?: string; q?: string }>;
};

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
  const unreadCounts = getUnreadCounts();
  const totalUnread = Object.values(unreadCounts).reduce(
    (sum, count) => sum + count,
    0,
  );
  const { embedModel } = getNewsSettings();
  const digest = getLatestDigest();

  return (
    <div className="mx-auto w-full max-w-[1000px] pb-24 pt-6 lg:pb-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">
            Новости
          </h1>
          <span className="font-mono text-[11px] tabular-nums text-ink-muted">
            {totalUnread} непрочитанных
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/news/feeds"
            className="inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-medium text-ink-secondary transition-colors duration-100 hover:bg-light-raised hover:text-ink dark:hover:bg-dark-raised"
          >
            Настроить подписки
          </Link>
          <Link
            href="/news/digest"
            className="inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-medium text-ink-secondary transition-colors duration-100 hover:bg-light-raised hover:text-ink dark:hover:bg-dark-raised"
          >
            Дайджест
          </Link>
          <form action={refreshNews}>
            <SubmitButton
              pendingText="Обновляю…"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-[13px] font-medium text-brand-fg transition-colors duration-100 hover:bg-brand-hover disabled:opacity-60"
            >
              <RefreshCw size={14} strokeWidth={1.5} />
              Собрать сейчас
            </SubmitButton>
          </form>
        </div>
      </header>

      <div className="mt-5 flex flex-col gap-4">
        <FeedFilter
          feeds={feeds}
          unread={unreadCounts}
          activeId={feedId}
          view={view}
          query={query}
        />


        {digest && digest.items.length > 0 && (
          <section className="flex flex-col gap-3 rounded-xl border border-light-200 bg-light-secondary p-4 dark:border-dark-200 dark:bg-dark-secondary">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-ink">
                  Дайджест дня
                </h2>
                <span className="rounded-full bg-accent-tintLight px-2 py-0.5 font-mono text-[11px] tabular-nums text-accent-onTintLight dark:bg-accent-tintDark dark:text-accent-onTintDark">
                  {digest.items.length} главных
                </span>
              </div>
              <Link
                href="/news/digest"
                className="text-xs text-brand transition-colors duration-100 hover:text-brand-hover"
              >
                весь дайджест →
              </Link>
            </div>
            <ol className="flex flex-col gap-2">
              {digest.items.map((item, i) => (
                <li
                  key={item.itemId}
                  className="flex items-baseline justify-between gap-4"
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 text-sm text-ink transition-colors duration-100 hover:text-brand"
                  >
                    <span className="mr-2 font-mono text-[11px] tabular-nums text-brand">
                      {i + 1}.
                    </span>
                    {item.title}
                  </a>
                  <span className="hidden shrink-0 text-xs text-ink-muted sm:inline">
                    {item.feedTitle}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <nav
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Разделы"
        >
          {views.map(({ id, title }) => (
            <Link
              key={id}
              href={newsHref({ feedId, view: id, query })}
              aria-current={id === view ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 items-center rounded-full border px-3 text-[13px] transition-colors duration-100',
                id === view
                  ? 'border-brand bg-brand-tintLight font-medium text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
                  : 'border-transparent text-ink-secondary hover:bg-light-raised hover:text-ink dark:hover:bg-dark-raised',
              )}
            >
              {title}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <form
            method="get"
            action="/news"
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            {feedId && <input type="hidden" name="feed" value={feedId} />}
            {view !== 'unread' && (
              <input type="hidden" name="view" value={view} />
            )}
            <div className="relative min-w-0 flex-1">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Поиск по заголовку и тексту"
                className="h-9 w-full rounded-lg border border-light-200 bg-light-secondary pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-secondary"
              />
            </div>
            <SubmitButton
              pendingText="Ищу…"
              className="h-9 shrink-0 rounded-lg border border-light-200 px-3 text-[13px] text-ink transition-colors duration-100 hover:bg-light-raised disabled:opacity-60 dark:border-dark-200 dark:hover:bg-dark-raised"
            >
              Найти
            </SubmitButton>
          </form>

          <div className="flex items-center gap-1">
            <RankButton />
            <form action={markAllRead.bind(null, feedId)}>
              <SubmitButton
                pendingText="Отмечаю…"
                className="h-9 rounded-lg px-3 text-[13px] text-ink-secondary transition-colors duration-100 hover:bg-light-raised hover:text-ink disabled:opacity-60 dark:hover:bg-dark-raised"
              >
                Прочитать все
              </SubmitButton>
            </form>
          </div>
        </div>

        <div>
          <EmbedAuto initialEnabled={embedModel !== null} />
        </div>

        {news.length === 0 && (
          <p className="py-16 text-center text-sm text-ink-muted">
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
    </div>
  );
};

export default Page;
