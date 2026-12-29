'use client';

import { useActionState } from 'react';
import { fieldClass } from '@/modules/core/ui/fieldClass';
import { addTopic } from '../actions';

const TopicForm = () => {
  const [error, formAction, isPending] = useActionState(addTopic, null);

  return (
    <form action={formAction}>
      <fieldset
        disabled={isPending}
        className="flex min-w-0 gap-2 disabled:opacity-60"
      >
        <input
          name="topic"
          aria-label="Тема"
          placeholder="Например, Nuxt"
          className={fieldClass}
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm text-brand-fg hover:bg-brand-hover"
        >
          Следить
        </button>
      </fieldset>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
};

export default TopicForm;
