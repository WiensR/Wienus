'use client';

import { ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { useEffect, useMemo, useState } from 'react';
import { MinimalProvider } from '@/lib/models/types';
import { useChat } from '@/lib/hooks/useChat';
import { AnimatePresence, motion } from 'motion/react';

const ChatModelChip = () => {
  const [providers, setProviders] = useState<MinimalProvider[]>([]);
  const [query, setQuery] = useState('');
  const { setChatModelProvider, chatModelProvider } = useChat();

  useEffect(() => {
    let cancelled = false;
    fetch('/api/providers')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.providers) setProviders(data.providers);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const currentName = useMemo(() => {
    if (!chatModelProvider) return '';
    const p = providers.find((x) => x.id === chatModelProvider.providerId);
    const m = p?.chatModels.find((x) => x.key === chatModelProvider.key);
    return m?.name ?? '';
  }, [providers, chatModelProvider]);

  const filtered = providers
    .map((provider) => ({
      ...provider,
      chatModels: provider.chatModels.filter(
        (model) =>
          model.name.toLowerCase().includes(query.toLowerCase()) ||
          provider.name.toLowerCase().includes(query.toLowerCase()),
      ),
    }))
    .filter((p) => p.chatModels.length > 0);

  return (
    <Popover className="relative">
      {({ open }) => (
        <>
          <PopoverButton
            type="button"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-light-200 bg-light-secondary px-3 text-left transition-colors duration-100 hover:bg-light-raised focus:outline-none dark:border-dark-200 dark:bg-dark-secondary dark:hover:bg-dark-raised"
          >
            <span className="max-w-[220px] truncate text-xs font-medium text-ink">
              {currentName || 'Выберите модель'}
            </span>
            <ChevronDown
              size={14}
              strokeWidth={1.5}
              className="text-ink-muted"
            />
          </PopoverButton>
          <AnimatePresence>
            {open && (
              <PopoverPanel
                static
                className="absolute z-20 mt-2 w-[280px] left-0"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                  className="origin-top-left flex max-h-[320px] w-full flex-col overflow-hidden rounded-2xl border border-light-200 bg-light-popover shadow-lg dark:border-dark-200 dark:bg-dark-popover"
                >
                  <div className="border-b border-light-200 p-2 dark:border-dark-200">
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
                      />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Поиск моделей..."
                        className="w-full rounded-lg border border-transparent bg-light-secondary py-1.5 pl-7 pr-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none dark:bg-dark-secondary"
                      />
                    </div>
                  </div>
                  <div className="overflow-y-auto">
                    {filtered.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-ink-secondary">
                        Модели не найдены
                      </div>
                    ) : (
                      filtered.map((provider) => (
                        <div key={provider.id}>
                          <div className="sticky top-0 border-b border-light-200/50 bg-light-popover px-3 py-1.5 text-[10px] uppercase tracking-wider text-ink-muted dark:border-dark-200/50 dark:bg-dark-popover">
                            {provider.name}
                          </div>
                          <div className="flex flex-col p-1">
                            {provider.chatModels.map((model) => {
                              const selected =
                                chatModelProvider?.providerId === provider.id &&
                                chatModelProvider?.key === model.key;
                              return (
                                <button
                                  key={model.key}
                                  type="button"
                                  onClick={() => {
                                    setChatModelProvider({
                                      providerId: provider.id,
                                      key: model.key,
                                    });
                                    localStorage.setItem(
                                      'chatModelProviderId',
                                      provider.id,
                                    );
                                    localStorage.setItem(
                                      'chatModelKey',
                                      model.key,
                                    );
                                  }}
                                  className={cn(
                                    'flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors',
                                    selected
                                      ? 'bg-brand-tintLight text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
                                      : 'text-ink hover:bg-light-raised dark:hover:bg-dark-raised',
                                  )}
                                >
                                  <span className="truncate">{model.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </PopoverPanel>
            )}
          </AnimatePresence>
        </>
      )}
    </Popover>
  );
};

export default ChatModelChip;
