'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { deleteLead, scoreLead } from '../company/leadActions';

type Lead = {
  id: string;
  domain: string;
  url: string;
  title: string;
  snippet: string;
  fit: number | null;
  fitNote: string | null;
};

const LeadItem = ({ lead }: { lead: Lead }) => {
  const [pending, startTransition] = useTransition();
  const [scoring, setScoring] = useState(false);

  const score = () => {
    setScoring(true);
    startTransition(async () => {
      try {
        const result = await scoreLead(lead.id);
        if (!result.ok) toast.error(result.error);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
      setScoring(false);
    });
  };

  const remove = () => {
    if (!window.confirm('Удалить компанию из списка?')) return;
    startTransition(async () => {
      try {
        await deleteLead(lead.id);
      } catch {
        toast.error('Не удалось удалить');
      }
    });
  };

  return (
    <li className="rounded-xl border border-light-200 p-3 dark:border-dark-200">
      <div className="flex items-baseline gap-2">
        <p className="text-sm font-medium text-black dark:text-white">
          {lead.domain}
        </p>
        {lead.fit !== null && (
          <span className="rounded-full bg-brand/15 px-2 py-0.5 text-xs text-brand-onTintLight dark:text-brand-onTintDark">
            {lead.fit}%
          </span>
        )}
      </div>
      <p className="text-xs text-black/50 dark:text-white/50">{lead.title}</p>
      {lead.snippet && (
        <p className="mt-1 text-sm text-black/70 dark:text-white/70">
          {lead.snippet}
        </p>
      )}
      {lead.fitNote && (
        <p className="mt-2 text-sm text-black/80 dark:text-white/80">
          {lead.fitNote}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <a
          href={lead.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-brand hover:underline dark:text-brand-hover"
        >
          Открыть
        </a>
        <button
          type="button"
          onClick={score}
          disabled={pending || scoring}
          className="text-sm text-brand hover:underline disabled:opacity-60 dark:text-brand-hover"
        >
          {scoring
            ? 'Оцениваю…'
            : lead.fit === null
              ? 'Оценить'
              : 'Переоценить'}
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="text-sm text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
        >
          Удалить
        </button>
      </div>
    </li>
  );
};

export default LeadItem;
