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
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-xl border border-light-200 bg-light-secondary p-4 dark:border-dark-200 dark:bg-dark-secondary"
    >
      <label className="flex flex-col gap-2">
        <span className="text-[13px] font-medium text-black/60 dark:text-white/60">
          Вопрос для исследования
        </span>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          placeholder="Например: как устроен рынок труда frontend-разработчиков в России в 2026 году?"
          className="w-full resize-none rounded-lg border border-light-200 bg-light-primary px-3 py-2.5 text-sm text-black placeholder:text-black/40 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-primary dark:text-white dark:placeholder:text-white/40 dark:focus:border-brand-hover dark:focus:ring-brand-hover"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2">
            <span className="text-xs text-black/60 dark:text-white/60">
              Глубина
            </span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ResearchMode)}
              className="h-8 rounded-md border border-light-200 bg-light-primary pl-3 pr-8 text-[13px] text-black focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-primary dark:text-white dark:focus:border-brand-hover dark:focus:ring-brand-hover"
            >
              {researchModes.map((value) => (
                <option key={value} value={value}>
                  {MODES[value].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={pending || question.trim().length < 10}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-accent px-4 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Запускаю…' : 'Запустить исследование'}
        </button>
      </div>

      <p className="text-xs text-black/45 dark:text-white/45">
        {MODES[mode].hint}
      </p>
    </form>
  );
};

export default ResearchForm;
