'use client';

import { cn } from '@/lib/utils';
import {
  BookOpenText,
  Briefcase,
  Home,
  Search,
  SquarePen,
  Settings,
  Plus,
  ArrowLeft,
  Newspaper,
  FlaskConical,
} from 'lucide-react';
import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import React, { useState, type ReactNode } from 'react';
import Layout from './Layout';
import {
  Description,
  Dialog,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react';
import SettingsButton from './Settings/SettingsButton';

const VerticalIconContainer = ({ children }: { children: ReactNode }) => {
  return <div className="flex flex-col items-center w-full">{children}</div>;
};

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

const Sidebar = ({
  children,
  counts,
}: {
  children: React.ReactNode;
  counts?: NavCounts;
}) => {
  const segments = useSelectedLayoutSegments();
  const [isOpen, setIsOpen] = useState<boolean>(true);

  const navLinks: NavLink[] = [
    {
      icon: Home,
      href: '/',
      active: segments.length === 0 || segments.includes('c'),
      label: 'Home',
    },
    {
      icon: Search,
      href: '/discover',
      active: segments.includes('discover'),
      label: 'Discover',
    },
    {
      icon: BookOpenText,
      href: '/library',
      active: segments.includes('library'),
      label: 'Library',
    },
    {
      icon: Briefcase,
      href: '/jobs',
      active: segments.includes('jobs'),
      label: 'Jobs',
      badge: counts?.jobsDue ? counts.jobsDue : (counts?.jobsActive ?? 0),
      badgeTone: counts?.jobsDue ? 'due' : 'normal',
    },
    {
      icon: Newspaper,
      href: '/news',
      active: segments.includes('news'),
      label: 'News',
      badge: counts?.newsUnread ?? 0,
      badgeTone: 'normal',
    },
    {
      icon: FlaskConical,
      href: '/research',
      active: segments.includes('research'),
      label: 'Research',
    },
  ];

  return (
    <div>
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-[72px] lg:flex-col border-r border-light-200 dark:border-dark-200">
        <div className="flex grow flex-col items-center justify-between gap-y-5 overflow-y-auto bg-light-secondary dark:bg-dark-secondary px-2 py-8 shadow-sm shadow-light-200/10 dark:shadow-black/25">
          <a
            className="p-2.5 rounded-full bg-light-200 text-black/70 dark:bg-dark-200 dark:text-white/70 hover:opacity-70 hover:scale-105 tansition duration-200"
            href="/"
          >
            <Plus size={19} className="cursor-pointer" />
          </a>
          <VerticalIconContainer>
            {navLinks.map((link, i) => (
              <Link
                key={i}
                href={link.href}
                className={cn(
                  'relative flex flex-col items-center justify-center space-y-0.5 cursor-pointer w-full py-2 rounded-lg',
                  link.active
                    ? 'text-black/70 dark:text-white/70 '
                    : 'text-black/60 dark:text-white/60',
                )}
              >
                <div
                  className={cn(
                    link.active && 'bg-light-200 dark:bg-dark-200',
                    'group relative rounded-lg hover:bg-light-200 hover:dark:bg-dark-200 transition duration-200',
                  )}
                >
                  <link.icon
                    size={25}
                    className={cn(
                      !link.active && 'group-hover:scale-105',
                      'transition duration:200 m-1.5',
                    )}
                  />
                  {!!link.badge && (
                    <span
                      className={cn(
                        'absolute -right-1 -top-1 min-w-4 rounded-full px-1 text-center text-[10px] leading-4 text-white',
                        link.badgeTone === 'due'
                          ? 'bg-yellow-600 dark:bg-yellow-500'
                          : 'bg-sky-600 dark:bg-sky-500',
                      )}
                    >
                      {link.badge > 99 ? '99+' : link.badge}
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    link.active
                      ? 'text-black/80 dark:text-white/80'
                      : 'text-black/60 dark:text-white/60',
                    'text-[10px]',
                  )}
                >
                  {link.label}
                </p>
              </Link>
            ))}
          </VerticalIconContainer>

          <div className="flex flex-col items-center gap-y-3">
            <Link
              href="/settings"
              className={cn(
                'p-2 rounded-lg text-black/60 hover:bg-light-200 hover:text-black/80 dark:text-white/60 dark:hover:bg-dark-200 dark:hover:text-white/80',
                segments.includes('settings') &&
                  'bg-light-200 text-black/80 dark:bg-dark-200 dark:text-white/80',
              )}
              aria-label="Модели"
            >
              <Settings size={22} />
            </Link>
            <SettingsButton />
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 w-full z-50 flex flex-row items-center gap-x-6 bg-light-secondary dark:bg-dark-secondary px-4 py-4 shadow-sm lg:hidden">
        {navLinks.map((link, i) => (
          <Link
            key={i}
            href={link.href}
            className={cn(
              'relative flex flex-col items-center justify-center space-y-0.5 cursor-pointer w-full py-2 rounded-lg',
              link.active
                ? 'text-black/70 dark:text-white/70 '
                : 'text-black/60 dark:text-white/60',
            )}
          >
            <div
              className={cn(
                link.active && 'bg-light-200 dark:bg-dark-200',
                'group relative rounded-lg hover:bg-light-200 hover:dark:bg-dark-200 transition duration-200',
              )}
            >
              <link.icon
                size={25}
                className={cn(
                  !link.active && 'group-hover:scale-105',
                  'transition duration:200 m-1.5',
                )}
              />
              {!!link.badge && (
                <span
                  className={cn(
                    'absolute -right-1 -top-1 min-w-4 rounded-full px-1 text-center text-[10px] leading-4 text-white',
                    link.badgeTone === 'due'
                      ? 'bg-yellow-600 dark:bg-yellow-500'
                      : 'bg-sky-600 dark:bg-sky-500',
                  )}
                >
                  {link.badge > 99 ? '99+' : link.badge}
                </span>
              )}
            </div>
            <p
              className={cn(
                link.active
                  ? 'text-black/80 dark:text-white/80'
                  : 'text-black/60 dark:text-white/60',
                'text-[10px]',
              )}
            >
              {link.label}
            </p>
          </Link>
        ))}
      </div>

      <Layout>{children}</Layout>
    </div>
  );
};

export default Sidebar;
