'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenText,
  Bookmark,
  ExternalLink,
  FileText,
  MessageSquare,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { cn, formatTimeDifference } from '@/lib/utils';
import {
  getSavedDiscover,
  removeSavedDiscover,
  type SavedDiscover,
} from '@/modules/discover/actions';
import { discoverHost, discoverHref } from '@/components/Discover/types';
import DeleteChat from '@/components/DeleteChat';
import { SkeletonRow } from '@/components/ui/Skeleton';

export interface Chat {
  id: string;
  title: string;
  createdAt: string;
  sources: string[];
  files: { fileId: string; name: string }[];
}

type Tab = 'chats' | 'files' | 'saved';

const tabs: { id: Tab; label: string }[] = [
  { id: 'chats', label: 'Чаты' },
  { id: 'files', label: 'Файлы' },
  { id: 'saved', label: 'Сохранённое' },
];

type FileRow = {
  fileId: string;
  name: string;
  chatId: string;
  chatTitle: string;
  createdAt: string;
};

const pluralFiles = (n: number) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'файл';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'файла';
  return 'файлов';
};

const sourcesLabel = (sources: string[]) => {
  if (sources.length === 0) return null;
  const named = sources
    .slice(0, 2)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(', ');
  return sources.length <= 2 ? named : `${named} + ${sources.length - 2}`;
};

const Page = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedDiscover[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('chats');
  const [query, setQuery] = useState('');
  const [onlyWithFiles, setOnlyWithFiles] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchChats = async () => {
      setLoading(true);

      const res = await fetch('/api/chats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();

      setChats(data.chats);
      setLoading(false);
    };

    fetchChats();
    getSavedDiscover()
      .then(setSavedArticles)
      .catch(() => {});
  }, []);

  const removeSaved = async (url: string) => {
    setSavedArticles((prev) => prev.filter((a) => a.url !== url));
    try {
      await removeSavedDiscover(url);
    } catch {
      getSavedDiscover().then(setSavedArticles).catch(() => {});
    }
  };

  const needle = query.trim().toLowerCase();

  const visibleChats = useMemo(
    () =>
      chats.filter((chat) => {
        if (onlyWithFiles && chat.files.length === 0) return false;
        if (!needle) return true;
        return (
          chat.title.toLowerCase().includes(needle) ||
          chat.sources.some((s) => s.toLowerCase().includes(needle)) ||
          chat.files.some((f) => f.name.toLowerCase().includes(needle))
        );
      }),
    [chats, needle, onlyWithFiles],
  );

  const files = useMemo<FileRow[]>(
    () =>
      chats
        .flatMap((chat) =>
          chat.files.map((file) => ({
            fileId: file.fileId,
            name: file.name,
            chatId: chat.id,
            chatTitle: chat.title,
            createdAt: chat.createdAt,
          })),
        )
        .filter((row) => !needle || row.name.toLowerCase().includes(needle))
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [chats, needle],
  );

  const visibleSaved = useMemo(
    () =>
      savedArticles.filter(
        (a) =>
          !needle ||
          a.title.toLowerCase().includes(needle) ||
          a.content.toLowerCase().includes(needle),
      ),
    [savedArticles, needle],
  );

  return (
    <div className="mx-auto w-full max-w-[900px] pb-24 pt-6 lg:pb-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">
          Библиотека
        </h1>

        <div
          role="tablist"
          aria-label="Разделы библиотеки"
          className="flex items-center gap-6 border-b border-light-200 dark:border-dark-200"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-2 border-b-2 pb-3 text-[13px] font-medium transition-colors duration-100',
                tab === t.id
                  ? 'border-brand text-ink '
                  : 'border-transparent text-ink-secondary hover:text-ink',
              )}
            >
              {t.label}
              <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                {t.id === 'chats'
                  ? loading
                    ? '…'
                    : chats.length
                  : t.id === 'files'
                    ? files.length
                    : savedArticles.length}
              </span>
            </button>
          ))}
        </div>
      </header>

      <div className="mt-5 flex items-center gap-2">
        <div className="relative flex flex-1 items-center">
          <Search
            size={15}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск по библиотеке"
            placeholder="Поиск по чатам и источникам…"
            className="h-9 w-full rounded-lg border border-light-200 bg-light-secondary pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-secondary"
          />
        </div>

        {tab === 'chats' && (
          <button
            type="button"
            aria-pressed={filtersOpen}
            onClick={() => {
              setFiltersOpen((v) => !v);
              if (filtersOpen) setOnlyWithFiles(false);
            }}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors duration-100',
              filtersOpen || onlyWithFiles
                ? 'border-brand bg-brand-tintLight text-brand-onTintLight  dark:bg-brand-tintDark dark:text-brand-onTintDark'
                : 'border-light-200 bg-light-secondary text-ink-secondary hover:bg-light-raised hover:text-ink dark:border-dark-200 dark:bg-dark-secondary dark:hover:bg-dark-raised',
            )}
          >
            <SlidersHorizontal size={14} strokeWidth={1.5} />
            Фильтр
          </button>
        )}
      </div>

      {filtersOpen && tab === 'chats' && (
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            aria-pressed={onlyWithFiles}
            onClick={() => setOnlyWithFiles((v) => !v)}
            className={cn(
              'inline-flex h-7 items-center rounded-full border px-3 text-xs transition-colors duration-100',
              onlyWithFiles
                ? 'border-brand bg-brand-tintLight font-medium text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
                : 'border-light-200 text-ink-secondary hover:text-ink dark:border-dark-200',
            )}
          >
            Только с вложениями
          </button>
        </div>
      )}

      {tab === 'chats' &&
        (loading ? (
          <div className="mt-4 divide-y divide-light-200 overflow-hidden rounded-xl border border-light-200 bg-light-secondary dark:divide-dark-200 dark:border-dark-200 dark:bg-dark-secondary">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
        ) : visibleChats.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center px-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-light-200 bg-light-secondary dark:border-dark-200 dark:bg-dark-secondary">
              <BookOpenText className="text-ink-secondary" />
            </div>
            <p className="mt-3 text-sm text-ink-secondary">
              {needle || onlyWithFiles
                ? 'Ничего не нашлось.'
                : 'Чатов пока нет.'}
            </p>
            {!needle && !onlyWithFiles && (
              <p className="mt-1 text-sm text-ink-secondary">
                <Link
                  href="/"
                  className="text-brand hover:underline"
                >
                  Начните новый чат
                </Link>{' '}
                — он появится здесь.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 divide-y divide-light-200 overflow-hidden rounded-xl border border-light-200 bg-light-secondary dark:divide-dark-200 dark:border-dark-200 dark:bg-dark-secondary">
            {visibleChats.map((chat) => {
              const src = sourcesLabel(chat.sources);
              const subtitle = [
                src && `Источники: ${src}`,
                chat.files.length > 0 &&
                  `${chat.files.length} ${pluralFiles(chat.files.length)}`,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <div
                  key={chat.id}
                  className="group flex items-center justify-between gap-4 p-4 transition-colors duration-100 hover:bg-light-raised dark:hover:bg-dark-raised"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MessageSquare
                      size={16}
                      strokeWidth={1.5}
                      className="shrink-0 text-ink-muted"
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <Link
                        href={`/c/${chat.id}`}
                        className="truncate text-sm font-medium text-ink transition-colors duration-100 group-hover:text-brand"
                        title={chat.title}
                      >
                        {chat.title}
                      </Link>
                      {subtitle && (
                        <span className="truncate text-xs text-ink-muted">
                          {subtitle}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden whitespace-nowrap text-xs text-ink-muted sm:inline">
                      {formatTimeDifference(new Date(), chat.createdAt)} назад
                    </span>
                    <DeleteChat
                      chatId={chat.id}
                      chats={chats}
                      setChats={setChats}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {tab === 'files' &&
        (files.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center px-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-light-200 bg-light-secondary dark:border-dark-200 dark:bg-dark-secondary">
              <FileText className="text-ink-secondary" />
            </div>
            <p className="mt-3 text-sm text-ink-secondary">
              {needle ? 'Ничего не нашлось.' : 'Файлов пока нет.'}
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Прикрепите файл в{' '}
              <Link
                href="/"
                className="text-brand hover:underline"
              >
                чате
              </Link>
              , и он появится здесь.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-light-200 overflow-hidden rounded-xl border border-light-200 bg-light-secondary dark:divide-dark-200 dark:border-dark-200 dark:bg-dark-secondary">
            {files.map((file) => (
              <Link
                key={`${file.chatId}:${file.fileId}`}
                href={`/c/${file.chatId}`}
                className="group flex items-center justify-between gap-4 p-4 transition-colors duration-100 hover:bg-light-raised dark:hover:bg-dark-raised"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText
                    size={16}
                    strokeWidth={1.5}
                    className="shrink-0 text-ink-muted"
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-ink group-hover:text-brand">
                      {file.name}
                    </span>
                    <span className="truncate text-xs text-ink-muted">
                      из чата: {file.chatTitle}
                    </span>
                  </div>
                </div>
                <span className="hidden shrink-0 whitespace-nowrap text-xs text-ink-muted sm:inline">
                  {formatTimeDifference(new Date(), file.createdAt)} назад
                </span>
              </Link>
            ))}
          </div>
        ))}

      {tab === 'saved' &&
        (visibleSaved.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center px-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-light-200 bg-light-secondary dark:border-dark-200 dark:bg-dark-secondary">
              <Bookmark className="text-ink-secondary" />
            </div>
            <p className="mt-3 text-sm text-ink-secondary">
              {needle
                ? 'Ничего не нашлось.'
                : 'Сохранённых статей пока нет.'}
            </p>
            {!needle && (
              <p className="mt-1 text-sm text-ink-secondary">
                Нажмите закладку на карточке в{' '}
                <Link
                  href="/discover"
                  className="text-brand hover:underline"
                >
                  Обзоре
                </Link>
                .
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleSaved.map((article) => (
              <article
                key={article.url}
                className="flex flex-col overflow-hidden rounded-xl border border-light-200 bg-light-secondary transition-colors duration-100 hover:border-brand dark:border-dark-200 dark:bg-dark-secondary"
              >
                <Link href={discoverHref(article.url)} className="group block">
                  <div className="aspect-video w-full overflow-hidden border-b border-light-200 bg-light-raised dark:border-dark-200 dark:bg-dark-raised">
                    <img
                      src={article.thumbnail}
                      alt={article.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-2 p-4">
                    <h3 className="font-editorial text-[15px] font-semibold leading-[22px] text-ink line-clamp-3 group-hover:text-brand">
                      {article.title}
                    </h3>
                    <p className="font-editorialBody text-sm leading-[22px] text-ink-secondary line-clamp-2">
                      {article.content}
                    </p>
                  </div>
                </Link>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-light-200 px-4 py-3 dark:border-dark-200">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-center gap-1.5 text-xs text-ink-secondary hover:text-ink"
                    title="Открыть источник"
                  >
                    <ExternalLink size={13} className="shrink-0" />
                    <span className="truncate">{discoverHost(article.url)}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => removeSaved(article.url)}
                    aria-label="Убрать из сохранённых"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-light-200 text-accent transition-colors duration-100 hover:border-accent dark:border-dark-200"
                  >
                    <Bookmark size={15} strokeWidth={1.5} fill="currentColor" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ))}
    </div>
  );
};

export default Page;
