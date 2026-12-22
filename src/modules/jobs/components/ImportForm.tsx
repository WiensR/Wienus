import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { importVacancy } from '../actions';

const fieldClass =
  'w-full rounded-lg border border-light-200 bg-light-primary px-3 py-2 text-sm text-black placeholder:text-black/40 focus:outline-none focus:border-sky-500 dark:border-dark-200 dark:bg-dark-primary dark:text-white dark:placeholder:text-white/40';

type ImportFormProps = {
  onImported: (id: string) => void;
};

const ImportForm = ({ onImported }: ImportFormProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsPending(true);

    try {
      const result = await importVacancy({
        url: url.trim(),
        text,
        model: {
          providerId: localStorage.getItem('chatModelProviderId') ?? '',
          key: localStorage.getItem('chatModelKey') ?? '',
        },
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setUrl('');
      setText('');
      setIsOpen(false);
      onImported(result.id);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    } finally {
      setIsPending(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 self-start rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 transition-colors hover:bg-light-200 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
      >
        <Plus size={16} />
        Добавить вакансию
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-xl border border-light-200 bg-light-secondary p-4 dark:border-dark-200 dark:bg-dark-secondary"
    >
      <input
        type="url"
        aria-label="Ссылка на вакансию"
        placeholder="Ссылка (необязательно)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        disabled={isPending}
        className={fieldClass}
      />
      <textarea
        required
        rows={8}
        aria-label="Текст вакансии"
        placeholder="Вставь текст вакансии целиком"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={isPending}
        className={fieldClass}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm text-white hover:bg-sky-700 disabled:opacity-60"
        >
          {isPending && <Loader2 size={16} className="animate-spin" />}
          {isPending ? 'Разбираю…' : 'Разобрать и сохранить'}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => setIsOpen(false)}
          className="rounded-lg px-3 py-2 text-sm text-black/60 hover:bg-light-200 dark:text-white/60 dark:hover:bg-dark-200"
        >
          Отмена
        </button>
      </div>
    </form>
  );
};

export default ImportForm;
