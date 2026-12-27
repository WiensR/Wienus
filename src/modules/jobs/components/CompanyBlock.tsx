'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { enrichCompany } from '../company/actions';
import { NO_COMPANY, type CompanyInfo } from '../types';

type CompanyBlockProps = {
  company: string;
  initial: CompanyInfo | null;
};

const CompanyBlock = ({ company, initial }: CompanyBlockProps) => {
  const [info, setInfo] = useState(initial);
  const [pending, startTransition] = useTransition();

  if (company === NO_COMPANY) return null;

  const handleClick = () => {
    startTransition(async () => {
      try {
        const result = await enrichCompany(company);
        if (result.ok) setInfo(result.company);
        else toast.error(result.error);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <details className="mt-3 rounded-lg bg-light-secondary p-3 text-sm dark:bg-dark-secondary">
      <summary className="cursor-pointer font-medium text-black dark:text-white">
        Компания {company}
      </summary>

      {info ? (
        <>
          <p className="mt-2 whitespace-pre-line text-black/80 dark:text-white/80">
            {info.summary || 'Поиск не нашёл описаний, только ссылки.'}
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {info.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline dark:text-brand-hover"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={pending}
          className="mt-2 text-brand hover:underline disabled:opacity-60 dark:text-brand-hover"
        >
          {pending ? 'Ищу…' : 'Найти в интернете'}
        </button>
      )}
    </details>
  );
};

export default CompanyBlock;
