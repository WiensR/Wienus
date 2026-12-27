'use client';

import { cn } from '@/lib/utils';
import {
  BookOpenText,
  Briefcase,
  Home,
  Search,
  Settings,
  Plus,
  Newspaper,
  FlaskConical,
} from 'lucide-react';
import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import React from 'react';
import Layout from './Layout';
import ThemeToggle from './theme/ThemeToggle';

type NavLink = {
  icon: typeof Home;
  href: string;
  active: boolean;
  label: string;
  badge?: number;
  badgeTone?: 'normal' | 'due';
};

type NavCounts = {
  newsUnread: number;
  jobsActive: number;
  jobsDue: number;
};

const NavItem = ({
  link,
  onMobile = false,
}: {
  link: NavLink;
  onMobile?: boolean;
}) => (
  <Link
    href={link.href}
    className={cn(
      'relative flex w-full flex-col items-center justify-center gap-1 rounded-lg py-2 transition-colors duration-100 border border-transparent',
      link.active
        ? 'border-light-200 bg-light-raised text-black/80 dark:border-dark-200 dark:bg-dark-raised dark:text-white/90'
        : 'text-black/60 hover:bg-light-raised dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white/90',
    )}
  >
    {link.active && !onMobile && (
      <span
        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-brand dark:bg-brand-hover"
        aria-hidden="true"
      />
    )}
    <link.icon
      size={20}
      strokeWidth={1.5}
      className={cn(link.active && 'text-brand dark:text-brand-hover')}
    />
    <span className="text-[11px] font-medium leading-3">{link.label}</span>
    {!!link.badge && (
      <span
        className={cn(
          'absolute right-1.5 top-1 min-w-4 rounded-full px-1 text-center font-mono text-[10px] leading-4 tabular-nums text-white',
          link.badgeTone === 'due'
            ? 'bg-accent'
            : 'bg-brand dark:text-dark-primary',
        )}
      >
        {link.badge > 99 ? '99+' : link.badge}
      </span>
    )}
  </Link>
);

const Sidebar = ({
  children,
  counts,
}: {
  children: React.ReactNode;
  counts?: NavCounts;
}) => {
  const segments = useSelectedLayoutSegments();

  const navLinks: NavLink[] = [
    {
      icon: Home,
      href: '/',
      active: segments.length === 0 || segments.includes('c'),
      label: 'Главная',
    },
    {
      icon: Search,
      href: '/discover',
      active: segments.includes('discover'),
      label: 'Обзор',
    },
    {
      icon: BookOpenText,
      href: '/library',
      active: segments.includes('library'),
      label: 'Библиотека',
    },
    {
      icon: FlaskConical,
      href: '/research',
      active: segments.includes('research'),
      label: 'Исследования',
    },
    {
      icon: Briefcase,
      href: '/jobs',
      active: segments.includes('jobs'),
      label: 'Вакансии',
      badge: counts?.jobsDue ? counts.jobsDue : (counts?.jobsActive ?? 0),
      badgeTone: counts?.jobsDue ? 'due' : 'normal',
    },
    {
      icon: Newspaper,
      href: '/news',
      active: segments.includes('news'),
      label: 'Новости',
      badge: counts?.newsUnread ?? 0,
      badgeTone: 'normal',
    },
  ];

  return (
    <div>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-[84px] lg:flex-col lg:border-r lg:border-light-200 dark:lg:border-dark-200">
        <div className="flex grow flex-col items-center justify-between gap-y-5 overflow-y-auto bg-light-secondary px-2 py-4 dark:bg-dark-secondary">
          <div className="flex w-full flex-col items-center gap-3">
            <Link
              href="/"
              aria-label="Wienus"
              className="mb-1 flex h-9 w-9 items-center justify-center rounded-md border border-light-200 bg-light-primary text-[15px] font-semibold text-brand dark:border-dark-200 dark:bg-dark-primary dark:text-brand-hover"
            >
              W
            </Link>

            <Link
              href="/"
              aria-label="Новый чат"
              className="mb-2 flex h-11 w-11 items-center justify-center rounded-md bg-accent text-white transition-colors duration-100 hover:bg-accent/90"
            >
              <Plus size={20} strokeWidth={1.75} />
            </Link>

            {navLinks.map((link) => (
              <NavItem key={link.href} link={link} />
            ))}
          </div>

          <div className="flex w-full flex-col items-center gap-2 border-t border-light-200 pt-3 dark:border-dark-200">
            <ThemeToggle />
            <Link
              href="/settings"
              aria-label="Настройки"
              className={cn(
                'flex w-full flex-col items-center justify-center gap-1 rounded-lg py-2 transition-colors duration-100 border border-transparent',
                segments.includes('settings')
                  ? 'border-light-200 bg-light-raised text-black/80 dark:border-dark-200 dark:bg-dark-raised dark:text-white/90'
                  : 'text-black/60 hover:bg-light-raised dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white/90',
              )}
            >
              <Settings size={20} strokeWidth={1.5} />
              <span className="text-[11px] font-medium leading-3">Настройки</span>
            </Link>
          </div>
        </div>
      </aside>

      <nav className="fixed bottom-0 z-50 flex w-full flex-row items-center gap-x-2 border-t border-light-200 bg-light-secondary px-2 py-2 lg:hidden dark:border-dark-200 dark:bg-dark-secondary">
        {navLinks.map((link) => (
          <NavItem key={link.href} link={link} onMobile />
        ))}
        <ThemeToggle compact className="shrink-0" />
      </nav>

      <Layout>{children}</Layout>
    </div>
  );
};

export default Sidebar;
