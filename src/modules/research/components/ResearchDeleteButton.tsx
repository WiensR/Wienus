'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { deleteReport } from '../researchActions';

const ResearchDeleteButton = ({ id }: { id: string }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    if (!window.confirm('Удалить отчёт?')) return;

    startTransition(async () => {
      try {
        await deleteReport(id);
        router.push('/research');
      } catch {
        toast.error('Не удалось удалить отчёт');
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label="Удалить отчёт"
      className="inline-flex items-center gap-1.5 text-xs text-black/40 transition-colors duration-100 hover:text-red-500 disabled:opacity-60 dark:text-white/40 dark:hover:text-red-400"
    >
      <Trash2 size={13} strokeWidth={1.5} />
      {pending ? 'Удаляю…' : 'Удалить'}
    </button>
  );
};

export default ResearchDeleteButton;
