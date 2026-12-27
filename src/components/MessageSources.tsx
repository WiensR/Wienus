/* eslint-disable @next/next/no-img-element */
'use client';

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from '@headlessui/react';
import { ExternalLink, File } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Chunk } from '@/lib/types';
import { cn } from '@/lib/utils';

const domain = (url: string) =>
  url.includes('file_id://') || url === 'File'
    ? 'Файл'
    : url.replace(/.+\/\/|www\.|\..+/g, '');

const Favicon = ({ url }: { url: string }) => {
  if (url.includes('file_id://') || url === 'File') {
    return (
      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-light-raised dark:bg-dark-raised">
        <File size={11} className="text-black/50 dark:text-white/50" />
      </span>
    );
  }
  return (
    <img
      src={`https://s2.googleusercontent.com/s2/favicons?domain_url=${url}`}
      width={16}
      height={16}
      alt=""
      className="h-4 w-4 shrink-0 rounded"
      loading="lazy"
    />
  );
};

const MessageSources = ({ sources }: { sources: Chunk[] }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const closeModal = () => setIsDialogOpen(false);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {sources.slice(0, 4).map((source, i) => (
        <a
          key={i}
          href={source.metadata.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 transition-colors duration-100 hover:border-brand hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand dark:hover:bg-dark-raised"
        >
          <span className="w-4 shrink-0 text-right font-mono text-[11px] tabular-nums text-black/35 dark:text-white/35">
            {i + 1}.
          </span>
          <Favicon url={source.metadata.url} />
          <span className="truncate text-xs text-brand hover:underline dark:text-brand-hover">
            {source.metadata.title || domain(source.metadata.url)}
          </span>
        </a>
      ))}

      {sources.length > 4 && (
        <button
          type="button"
          onClick={() => setIsDialogOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 text-left transition-colors duration-100 hover:border-brand hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand dark:hover:bg-dark-raised"
        >
          <span className="w-4 shrink-0 text-right font-mono text-[11px] text-black/35 dark:text-white/35">
            +{sources.length - 4}
          </span>
          <span className="truncate text-xs text-black/60 dark:text-white/60">
            ещё источники
          </span>
        </button>
      )}

      <Transition appear show={isDialogOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={closeModal}>
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-100"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <DialogPanel className="w-full max-w-lg transform rounded-2xl border border-light-200 bg-light-primary p-6 text-left align-middle shadow-lg transition-all dark:border-dark-200 dark:bg-dark-primary">
                  <DialogTitle className="text-lg font-semibold text-black dark:text-white">
                    Источники
                  </DialogTitle>
                  <div className="mt-3 grid max-h-[380px] grid-cols-1 gap-2 overflow-auto pr-1">
                    {sources.map((source, i) => (
                      <a
                        key={i}
                        href={source.metadata.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg border border-light-200 bg-light-secondary px-3 py-2 transition-colors duration-100 hover:border-brand hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand dark:hover:bg-dark-raised"
                      >
                        <span className="w-5 shrink-0 text-right font-mono text-[11px] tabular-nums text-black/35 dark:text-white/35">
                          {i + 1}.
                        </span>
                        <Favicon url={source.metadata.url} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs text-brand dark:text-brand-hover">
                            {source.metadata.title || source.metadata.url}
                          </p>
                          <p className="truncate text-[11px] text-black/45 dark:text-white/45">
                            {domain(source.metadata.url)}
                          </p>
                        </div>
                        <ExternalLink
                          size={13}
                          className="shrink-0 text-black/30 dark:text-white/30"
                        />
                      </a>
                    ))}
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default MessageSources;
