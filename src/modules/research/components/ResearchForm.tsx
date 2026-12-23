'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { researchModes, type ResearchMode } from '../db/schema';
import { startResearch } from '../researchActions';

const MODES: Record<ResearchMode, { label: string; hint: string }> = {
  balanced: {
    label: 'Быстрый',
    hint: 'До 6 шагов. Страницы выбираются по смыслу (эмбеддинги), скрапится 2–3 штуки. Несколько минут даже на локальной модели.',
  },
  quality: {
    label: 'Глубокий',
    hint: 'До 25 шагов. Агент сам выбирает страницы, вытаскивает факты из каждой. Самый полный отчёт, но 20–40 минут на локальной модели.',
  },
};

const ResearchForm = () => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<ResearchMode>('quality');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await startResearch({ question, mode });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        setQuestion('');
        toast.success('Исследование запущено');
        router.push(`/research?id=${result.id}`);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {researchModes.map((value) => (
          <label
            key={value}
            className={
              value === mode
                ? 'cursor-pointer rounded-lg border border-sky-600 bg-sky-600 px-3 py-1.5 text-sm text-white'
                : 'cursor-pointer rounded-lg border border-light-200 px-3 py-1.5 text-sm text-black/70 hover:bg-light-200 dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-200'
            }
          >
            <input
              type="radio"
              name="mode"
              value={value}
              checked={value === mode}
              onChange={() => setMode(value)}
              className="sr-only"
            />
            {MODES[value].label}
          </label>
        ))}
      </div>
      <p className="text-xs text-black/50 dark:text-white/50">
        {MODES[mode].hint}
      </p>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={3}
        placeholder="Вопрос для отчёта: например, «как устроен рынок труда frontend-разработчиков в России в 2026»"
        className="w-full rounded-lg border border-light-200 bg-white px-3 py-2 text-sm text-black placeholder:text-black/40 focus:outline-none dark:border-dark-200 dark:bg-dark-200 dark:text-white dark:placeholder:text-white/40"
      />
      <button
        type="submit"
        disabled={pending || question.trim().length < 10}
        className="self-start rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
      >
        {pending ? 'Запускаю…' : 'Запустить исследование'}
      </button>
    </form>
  );
};

export default ResearchForm;
