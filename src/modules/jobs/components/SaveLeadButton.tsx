'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { saveLead } from '../company/leadActions';
import type { CompanyLead } from '../types';

const SaveLeadButton = ({
  lead,
  query,
}: {
  lead: CompanyLead;
  query: string;
}) => {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const save = () => {
    startTransition(async () => {
      try {
        const result = await saveLead({
          domain: lead.source,
          url: lead.url,
          title: lead.title,
          snippet: lead.snippet,
          query,
        });
        if (result.ok) {
          setSaved(true);
          toast.success('Сохранено');
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <button
      type="button"
      onClick={save}
      disabled={pending || saved}
      className="text-sm text-brand hover:underline disabled:opacity-60 dark:text-brand-hover"
    >
      {saved ? 'Сохранено' : pending ? 'Сохраняю…' : 'Сохранить'}
    </button>
  );
};

export default SaveLeadButton;
