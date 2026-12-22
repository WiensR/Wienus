'use client';

import { useFormStatus } from 'react-dom';

const RefreshButton = () => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
    >
      {pending ? 'Обновляю…' : 'Обновить'}
    </button>
  );
};

export default RefreshButton;
