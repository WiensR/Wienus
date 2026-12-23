'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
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
      className="text-xs text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
    >
      {pending ? 'Удаляю…' : 'Удалить'}
    </button>
  );
};

export default ResearchDeleteButton;
