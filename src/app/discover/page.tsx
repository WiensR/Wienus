'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe2Icon } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import HeroStory from '@/components/Discover/HeroStory';
import StoryCard from '@/components/Discover/StoryCard';
import { SkeletonHero, SkeletonStoryCard } from '@/components/ui/Skeleton';
import { Discover } from '@/components/Discover/types';
import { translateDiscover } from '@/modules/discover/translateAction';
import {
  getSavedDiscoverUrls,
  toggleSavedDiscover,
} from '@/modules/discover/actions';

export type { Discover };

const topics: { key: string; display: string }[] = [
  { display: 'Технологии и наука', key: 'tech' },
  { display: 'Финансы', key: 'finance' },
  { display: 'Искусство и культура', key: 'art' },
  { display: 'Спорт', key: 'sports' },
  { display: 'Развлечения', key: 'entertainment' },
];

const Page = () => {
  const [discover, setDiscover] = useState<Discover[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTopic, setActiveTopic] = useState<string>(topics[0].key);
  const [saved, setSaved] = useState<string[]>([]);

  // Защита от гонки запросов: в dev-режиме React дважды вызывает эффект,
  // и два ответа с разными случайными подборками перезаписывали друг друга.
  const requestId = useRef(0);
  const lastTopic = useRef<string | null>(null);

  useEffect(() => {
    getSavedDiscoverUrls()
      .then(setSaved)
      .catch(() => {});
  }, []);

  const toggleSave = useCallback(async (item: Discover) => {
    const wasSaved = saved.includes(item.url);
    setSaved((prev) =>
      wasSaved ? prev.filter((u) => u !== item.url) : [...prev, item.url],
    );

    try {
      const result = await toggleSavedDiscover({
        url: item.url,
        title: item.title,
        content: item.content,
        thumbnail: item.thumbnail,
      });
      setSaved((prev) =>
        result.saved
          ? prev.includes(item.url)
            ? prev
            : [...prev, item.url]
          : prev.filter((u) => u !== item.url),
      );
    } catch (err) {
      console.error('Failed to toggle saved discover item:', err);
      setSaved((prev) =>
        wasSaved ? [...prev, item.url] : prev.filter((u) => u !== item.url),
      );
      toast.error('Не удалось сохранить статью');
    }
  }, [saved]);

  const fetchArticles = async (topic: string) => {
    const id = ++requestId.current;
    setLoading(true);
    try {
      const res = await fetch(`/api/discover?topic=${topic}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();

      if (id !== requestId.current) return;

      if (!res.ok) {
        toast.error(data.message ?? 'Error fetching data');
        return;
      }

      const blogs: Discover[] = data.blogs.filter(
        (blog: Discover) => blog.thumbnail,
      );

      // Показываем список один раз — дальше только подменяем тексты перевода
      // по url, сохраняя порядок и состав карточек.
      setDiscover(blogs);
      setLoading(false);

      try {
        const translated = await translateDiscover({ items: blogs });
        if (id !== requestId.current) return;

        const byUrl = new Map(translated.map((item) => [item.url, item]));
        setDiscover((prev) =>
          prev
            ? prev.map((item) => byUrl.get(item.url) ?? item)
            : translated,
        );
      } catch (err) {
        console.warn('Failed to translate discover items:', err);
      }
    } catch (err: any) {
      if (id !== requestId.current) return;
      console.error('Error fetching data:', err.message);
      toast.error('Error fetching data');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (lastTopic.current === activeTopic) return;
    lastTopic.current = activeTopic;
    void fetchArticles(activeTopic);
  }, [activeTopic]);

  const today = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  const items = discover ?? [];
  const lead = items[0];
  const trio = items.slice(1, 4);
  const feature = items[4];
  const rest = items.slice(5);

  return (
    <div className="mx-auto w-full max-w-[1060px] pb-24 pt-6 lg:pb-10">
      <header className="flex flex-col gap-4 border-b border-light-200 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-dark-200">
        <div className="flex items-center gap-3">
          <Globe2Icon
            size={28}
            strokeWidth={1.5}
            className="shrink-0 text-ink"
          />
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-editorial text-[28px] font-semibold leading-9 tracking-[-0.4px] text-ink">
              D
              <span className="relative inline-block">
                ı
                <span className="absolute left-1/2 top-[0.22em] h-[0.17em] w-[0.17em] -translate-x-1/2 rounded-full bg-accent" />
              </span>
              scovery
            </h1>
            <span className="text-xs text-ink-muted">
              Подборка дня · {today}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Темы">
          {topics.map((t) => {
            const active = activeTopic === t.key;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTopic(t.key)}
                className={cn(
                  'h-8 rounded-full border px-3 text-[13px] font-medium transition-colors duration-100',
                  active
                    ? 'border-brand bg-brand-tintLight text-brand-onTintLight  dark:bg-brand-tintDark dark:text-brand-onTintDark'
                    : 'border-light-200 bg-light-secondary text-ink-secondary hover:border-brand hover:text-ink dark:border-dark-200 dark:bg-dark-secondary ',
                )}
              >
                {t.display}
              </button>
            );
          })}
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col gap-6 pt-6" aria-busy="true" aria-label="Загружаем подборку">
          <SkeletonHero />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SkeletonStoryCard />
            <SkeletonStoryCard />
            <SkeletonStoryCard />
          </div>
        </div>
      ) : items.length === 0 ? (
        <p className="py-24 text-center text-sm text-ink-secondary">
          Подборка пуста. Попробуйте другую тему.
        </p>
      ) : (
        <div className="flex flex-col gap-6 pt-6">
          {lead && (
            <HeroStory
              item={lead}
              saved={saved.includes(lead.url)}
              onToggleSave={toggleSave}
            />
          )}

          {trio.length > 0 && (
            <section
              aria-label="Главные материалы"
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {trio.map((item) => (
                <StoryCard
                  key={item.url}
                  item={item}
                  saved={saved.includes(item.url)}
                  onToggleSave={toggleSave}
                />
              ))}
            </section>
          )}

          {feature && (
            <HeroStory
              item={feature}
              saved={saved.includes(feature.url)}
              onToggleSave={toggleSave}
              flipped
            />
          )}

          {rest.length > 0 && (
            <section
              aria-label="Ещё материалы"
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {rest.map((item) => (
                <StoryCard
                  key={item.url}
                  item={item}
                  saved={saved.includes(item.url)}
                  onToggleSave={toggleSave}
                />
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default Page;
