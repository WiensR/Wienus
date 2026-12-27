'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { cn } from '@/lib/utils';

type SubmitButtonProps = {
  pendingText: string;
  children: ReactNode;
  className?: string;
};

const SubmitButton = ({ pendingText, children, className }: SubmitButtonProps) => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200',
        className,
      )}
    >
      {pending ? pendingText : children}
    </button>
  );
};

export default SubmitButton;
