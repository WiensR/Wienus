'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { addSource } from '../sourceActions';
import { searchChannels } from '../channelActions';
import type { ChannelLead } from '../types';

const FindChannels = () => {
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  const [channels, setChannels] = useState<ChannelLead[] | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await searchChannels({ query });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        setChannels(result.channels);
        if (result.channels.length === 0) toast.info('Каналов не нашлось');
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  const add = async (channel: ChannelLead) => {
    setAdding(channel.username);
    try {
      const form = new FormData();
      form.set('link', channel.url);
      form.set('title', channel.title.slice(0, 100));

      const result = await addSource(form);

      if (result.ok) {
        toast.success('Канал добавлен в источники');
        setChannels(
          (prev) =>
            prev?.map((c) =>
              c.username === channel.username ? { ...c, already: true } : c,
            ) ?? null,
        );
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    }
    setAdding(null);
  };

  return (
    <section className="mt-8">
      <h2 className="font-medium text-ink">
        Найти Telegram-каналы
      </h2>
      <p className="mb-3 text-xs text-ink-secondary">
        Поиск по вебу: «вакансии frontend», «vue удалённо» и т.п. Найденное
        можно сразу добавить к отслеживаемым.
      </p>

      <form onSubmit={search} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Что искать в каналах"
          className="min-w-0 flex-1 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 text-sm text-ink placeholder:text-ink-muted dark:border-dark-200 dark:bg-dark-secondary"
        />
        <button
          type="submit"
          disabled={pending || query.trim().length < 2}
          className="rounded-lg border border-light-200 px-3 py-2 text-sm text-ink hover:bg-light-raised disabled:opacity-60 dark:border-dark-200 dark:hover:bg-dark-raised"
        >
          {pending ? 'Ищу…' : 'Найти'}
        </button>
      </form>

      {channels && channels.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {channels.map((channel) => (
            <li
              key={channel.url}
              className="rounded-xl border border-light-200 p-3 dark:border-dark-200"
            >
              <p className="text-sm font-medium text-ink">
                {channel.title}
              </p>
              <p className="text-xs text-ink-secondary">
                {channel.url}
              </p>
              {channel.snippet && (
                <p className="mt-1 text-sm text-ink">
                  {channel.snippet}
                </p>
              )}
              <div className="mt-2">
                {channel.already ? (
                  <span className="text-xs text-ink-secondary">
                    уже в источниках
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => add(channel)}
                    disabled={adding === channel.username}
                    className="rounded-lg border border-light-200 px-3 py-1.5 text-sm text-brand hover:bg-light-raised disabled:opacity-60 dark:border-dark-200 dark:hover:bg-dark-raised"
                  >
                    {adding === channel.username
                      ? 'Добавляю…'
                      : 'Добавить в источники'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default FindChannels;
