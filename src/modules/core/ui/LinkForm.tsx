'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import type { SaveResult } from '../types';
import { fieldClass } from './fieldClass';

type LinkFormProps = {
  saveAction: (form: FormData) => Promise<SaveResult>;
};

const LinkForm = ({ saveAction }: LinkFormProps) => {
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setIsPending(true);

    try {
      const result = await saveAction(form);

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
          placeholder="@канал, ссылка или почта"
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
          className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm text-brand-fg hover:bg-brand-hover"
        >
          Добавить
        </button>
      </fieldset>
    </form>
  );
};

export default LinkForm;
