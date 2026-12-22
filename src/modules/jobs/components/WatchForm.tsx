'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { addWatch } from '../market/actions';

const fieldClass =
  'min-w-0 flex-1 rounded-lg border border-light-200 bg-white px-3 py-2 text-sm dark:border-dark-200 dark:bg-dark-200 dark:text-white';

const WatchForm = () => {
  const [pending, startTransition] = useTransition();
  const [label, setLabel] = useState('');
  const [keyword, setKeyword] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await addWatch({ label, keyword });
        if (result.ok) {
          setLabel('');
          setKeyword('');
          toast.success('Наблюдение добавлено');
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Название, например Frontend"
        className={fieldClass}
      />
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Слово для поиска"
        className={fieldClass}
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
      >
        {pending ? 'Считаю…' : 'Добавить'}
      </button>
    </form>
  );
};

export default WatchForm;
