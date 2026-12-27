'use client';

import { useChat } from '@/lib/hooks/useChat';
import { cn } from '@/lib/utils';

const modes = [
  { key: 'speed', label: 'Быстрый' },
  { key: 'balanced', label: 'Сбалансированный' },
  { key: 'quality', label: 'Глубокий' },
];

const ModeSwitch = ({ className }: { className?: string }) => {
  const { optimizationMode, setOptimizationMode } = useChat();

  return (
    <div
      role="group"
      aria-label="Режим ответа"
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border border-light-200 bg-light-secondary p-1 dark:border-dark-200 dark:bg-dark-secondary',
        className,
      )}
    >
      {modes.map((mode) => {
        const active = optimizationMode === mode.key;
        return (
          <button
            key={mode.key}
            type="button"
            aria-pressed={active}
            onClick={() => setOptimizationMode(mode.key)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] transition-colors duration-100',
              active
                ? mode.key === 'quality'
                  ? 'border border-accent/40 bg-accent-tintDark font-medium text-accent-onTintDark'
                  : 'bg-brand-tintLight font-medium text-brand-onTintLight dark:bg-brand-tintDark dark:text-brand-onTintDark'
                : 'text-black/55 hover:text-black/80 dark:text-white/55 dark:hover:text-white/80',
            )}
          >
            {mode.key === 'quality' && (
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  active ? 'bg-accent' : 'bg-accent/70',
                )}
              />
            )}
            {mode.label}
          </button>
        );
      })}
    </div>
  );
};

export default ModeSwitch;
