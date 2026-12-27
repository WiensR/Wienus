'use client';

import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { useChat } from '@/lib/hooks/useChat';
import { cn } from '@/lib/utils';
import SourceChips from './MessageInputActions/SourceChips';
import Attach from './MessageInputActions/Attach';

const EmptyChatMessageInput = () => {
  const { sendMessage } = useChat();
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const isInputFocused =
        el?.tagName === 'INPUT' ||
        el?.tagName === 'TEXTAREA' ||
        el?.hasAttribute('contenteditable');
      if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    inputRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const submit = () => {
    const text = message.trim();
    if (!text) return;
    sendMessage(text);
    setMessage('');
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          submit();
        }
      }}
      className="flex w-full flex-col gap-3"
    >
      <SourceChips />

      <div className="flex flex-col gap-2 rounded-2xl border border-light-200 bg-light-secondary p-3 transition-colors duration-100 focus-within:border-brand dark:border-dark-200 dark:bg-dark-secondary dark:focus-within:border-brand-hover">
        <TextareaAutosize
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          minRows={2}
          className="max-h-24 w-full resize-none bg-transparent px-1 text-sm text-black placeholder:text-black/40 focus:outline-none dark:text-white dark:placeholder:text-white/40 lg:max-h-36 xl:max-h-48"
          placeholder="Спросите что угодно…"
        />
        <div className="flex items-center justify-between">
          <Attach />
          <button
            type="submit"
            aria-label="Отправить сообщение"
            disabled={message.trim().length === 0}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-100',
              message.trim().length === 0
                ? 'cursor-not-allowed bg-light-raised text-black/30 dark:bg-dark-raised dark:text-white/30'
                : 'bg-brand text-white hover:bg-brand-hover dark:text-dark-primary',
            )}
          >
            <ArrowUp size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-black/40 dark:text-white/40">
        Enter — отправить, Shift+Enter — новая строка
      </p>
    </form>
  );
};

export default EmptyChatMessageInput;
