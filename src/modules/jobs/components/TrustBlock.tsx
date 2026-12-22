import { cn } from '@/lib/utils';
import type { Vacancy } from '../types';

type TrustBlockProps = {
  vacancy: Vacancy;
};

const TrustBlock = ({ vacancy }: TrustBlockProps) => (
  <details className="mt-3 rounded-lg bg-light-secondary p-3 text-sm dark:bg-dark-secondary">
    <summary className="cursor-pointer font-medium text-black dark:text-white">
      Доверие {vacancy.trust} из 100
    </summary>
    <ul className="mt-2 flex flex-col gap-1">
      {vacancy.trustReasons.map((reason) => (
        <li
          key={reason.text}
          className={cn(
            reason.ok
              ? 'text-black/80 dark:text-white/80'
              : 'text-red-600 dark:text-red-400',
          )}
        >
          {reason.text}
        </li>
      ))}
    </ul>
  </details>
);

export default TrustBlock;
