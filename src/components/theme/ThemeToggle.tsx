'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

const ThemeToggle = ({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) => {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  const isDark = !mounted || resolvedTheme !== 'light';

  const toggle = () => setTheme(isDark ? 'light' : 'dark');

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
        title={isDark ? 'Светлая тема' : 'Тёмная тема'}
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg border border-light-200 text-black/60 transition-colors duration-100 hover:bg-light-raised hover:text-black dark:border-dark-200 dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white',
          className,
        )}
      >
        {isDark ? (
          <Sun size={18} strokeWidth={1.5} />
        ) : (
          <Moon size={18} strokeWidth={1.5} />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      title={isDark ? 'Светлая тема' : 'Тёмная тема'}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-transparent py-2 text-black/60 transition-colors duration-100 hover:bg-light-raised hover:text-black dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white',
        className,
      )}
    >
      {isDark ? (
        <Sun size={20} strokeWidth={1.5} />
      ) : (
        <Moon size={20} strokeWidth={1.5} />
      )}
      <span className="text-[11px] font-medium leading-3">
        {isDark ? 'Светлая' : 'Тёмная'}
      </span>
    </button>
  );
};

export default ThemeToggle;
