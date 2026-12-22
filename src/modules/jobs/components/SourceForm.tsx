'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { fieldClass } from '@/modules/core/ui/fieldClass';
import { addSource } from '../sourceActions';

const SourceForm = () => {
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setIsPending(true);

    try {
      const result = await addSource(form);

      if (result.ok) formEl.reset();
      else toast.error(result.error);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset
        disabled={isPending}
        className="flex min-w-0 flex-col gap-2 disabled:opacity-60 sm:flex-row"
      >
        <input
          name="link"
          aria-label="Ссылка или канал"
          placeholder="@канал или ссылка"
          className={fieldClass}
        />
        <input
          name="title"
          aria-label="Название"
          placeholder="Название (необязательно)"
          className={fieldClass}
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-sky-600 px-4 py-2 text-sm text-white hover:bg-sky-700"
        >
          Добавить
        </button>
      </fieldset>
    </form>
  );
};

export default SourceForm;
