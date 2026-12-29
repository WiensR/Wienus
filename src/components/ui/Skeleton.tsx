'use client';

import { cn } from '@/lib/utils';

/**
 * Примитив скелетона: вместо спиннера показывает форму будущего контента.
 * Заливка — light-raised/dark-raised (см. tailwind.config → ramps), анимация pulse.
 */
export const Skeleton = ({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    aria-hidden="true"
    className={cn(
      'animate-pulse rounded-lg bg-light-raised dark:bg-dark-raised',
      className,
    )}
    {...rest}
  />
);

/** Строка списка: иконка + две строки текста + правый блок. */
export const SkeletonRow = ({ className }: { className?: string }) => (
  <div className={cn('flex items-center gap-3 p-4', className)}>
    <Skeleton className="h-4 w-4 shrink-0 rounded" />
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <Skeleton className="h-3 w-[55%]" />
      <Skeleton className="h-2.5 w-[35%]" />
    </div>
    <Skeleton className="h-2.5 w-16 shrink-0" />
  </div>
);

/** Карточка Discovery: обложка 16:9 + заголовок + две строки анонса. */
export const SkeletonStoryCard = () => (
  <div className="overflow-hidden rounded-xl border border-light-200 bg-light-secondary dark:border-dark-200 dark:bg-dark-secondary">
    <Skeleton className="aspect-video w-full rounded-none" />
    <div className="flex flex-col gap-2.5 p-4">
      <Skeleton className="h-3.5 w-[88%]" />
      <Skeleton className="h-3.5 w-[62%]" />
      <Skeleton className="mt-1 h-2.5 w-full" />
      <Skeleton className="h-2.5 w-[78%]" />
      <div className="mt-2 flex items-center justify-between">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="h-6 w-6 rounded" />
      </div>
    </div>
  </div>
);

/** Крупный герой Discovery (изображение справа, текст слева). */
export const SkeletonHero = () => (
  <div className="grid grid-cols-1 items-center gap-6 rounded-xl border border-light-200 bg-light-secondary p-5 dark:border-dark-200 dark:bg-dark-secondary lg:grid-cols-12">
    <div className="flex flex-col gap-3 lg:col-span-7">
      <Skeleton className="h-4 w-28 rounded-full" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-[80%]" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-[90%]" />
      <Skeleton className="h-3 w-[70%]" />
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-8 rounded" />
      </div>
    </div>
    <div className="lg:col-span-5">
      <Skeleton className="aspect-video w-full rounded-lg" />
    </div>
  </div>
);

export default Skeleton;
