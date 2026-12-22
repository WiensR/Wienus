import { cn } from '@/lib/utils';
import { getFreshness } from '../../core/freshness';
import { deleteSource, markSourceChecked } from '../sourceActions';
import type { JobSource } from '../types';

const linkButton = 'text-black/60 hover:underline dark:text-white/60';

type SourceItemProps = {
  source: JobSource;
};

const SourceItem = ({ source }: SourceItemProps) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-light-200 p-4 text-sm dark:border-dark-200">
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mr-auto font-medium text-black hover:underline dark:text-white"
    >
      {source.title}
    </a>

    <span
      className={cn(
        'text-xs text-black/50 dark:text-white/50',
        source.isDue && 'text-yellow-700 dark:text-yellow-400',
      )}
    >
      {source.checkedAt
        ? `Проверено: ${getFreshness(source.checkedAt).label.toLowerCase()}`
        : 'Ещё не проверялся'}
    </span>

    {source.kind === 'manual' && (
      <form action={markSourceChecked.bind(null, source.id)}>
        <button type="submit" className={linkButton}>
          Отметить проверку
        </button>
      </form>
    )}
    <form action={deleteSource.bind(null, source.id)}>
      <button type="submit" className={linkButton}>
        Удалить
      </button>
    </form>
  </li>
);

export default SourceItem;
