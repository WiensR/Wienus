'use client';

import { useChat } from '@/lib/hooks/useChat';
import { cn } from '@/lib/utils';
import { Globe, GraduationCap, MessagesSquare } from 'lucide-react';

const sourcesList = [
  { name: 'Web', key: 'web', icon: Globe },
  { name: 'Academic', key: 'academic', icon: GraduationCap },
  { name: 'Discussions', key: 'discussions', icon: MessagesSquare },
];

const SourceChips = () => {
  const { sources, setSources } = useChat();
  const anyActive = sourcesList.some((s) => sources.includes(s.key));

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Источники поиска"
    >
      {sourcesList.map((source) => {
        const active = sources.includes(source.key);
        const Icon = source.icon;
        return (
          <button
            key={source.key}
            type="button"
            aria-pressed={active}
            onClick={() =>
              setSources(
                active
                  ? sources.filter((s) => s !== source.key)
                  : [...sources, source.key],
              )
            }
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-100',
              active
                ? 'border-brand bg-brand-tintLight text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
                : 'border-light-200 bg-light-secondary text-ink-secondary hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:bg-dark-raised',
            )}
          >
            <Icon size={14} strokeWidth={1.5} />
            {source.name}
          </button>
        );
      })}
      {!anyActive && (
        <span className="text-xs text-ink-muted">
          поиск выключен
        </span>
      )}
    </div>
  );
};

export default SourceChips;
