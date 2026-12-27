'use client';

import { cn } from '@/lib/utils';
import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import AttachSmall from './MessageInputActions/AttachSmall';
import SourceChips from './MessageInputActions/SourceChips';
import { useChat } from '@/lib/hooks/useChat';

const MessageInput = () => {
  const { loading, sendMessage } = useChat();
  const [message, setMessage] = useState('');
  const [textareaRows, setTextareaRows] = useState(1);
  const [mode, setMode] = useState<'multi' | 'single'>('single');

  useEffect(() => {
    if (textareaRows >= 2 && message && mode === 'single') setMode('multi');
    else if (!message && mode === 'multi') setMode('single');
  }, [textareaRows, mode, message]);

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
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const submit = () => {
    const text = message.trim();
    if (!text || loading) return;
    sendMessage(text);
    setMessage('');
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <SourceChips />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !loading) {
            e.preventDefault();
            submit();
          }
        }}
        className={cn(
          'relative flex items-center overflow-visible border border-light-200 bg-light-secondary p-3 transition-colors duration-100 focus-within:border-brand dark:border-dark-200 dark:bg-dark-secondary dark:focus-within:border-brand-hover',
          mode === 'multi'
            ? 'flex-col items-stretch gap-2 rounded-2xl'
            : 'flex-row gap-2 rounded-2xl',
        )}
      >
        {mode === 'single' && <AttachSmall />}
        <TextareaAutosize
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onHeightChange={(height, props) => {
            setTextareaRows(Math.ceil(height / props.rowHeight));
          }}
          className="max-h-24 w-full flex-grow flex-shrink resize-none bg-transparent px-1 text-sm text-black placeholder:text-black/40 focus:outline-none dark:text-white dark:placeholder:text-white/40 lg:max-h-36 xl:max-h-48"
          placeholder="Спросите что угодно…"
        />

        <button
          type="submit"
          aria-label="Отправить сообщение"
          disabled={message.trim().length === 0 || loading}
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-100',
            message.trim().length === 0 || loading
              ? 'cursor-not-allowed bg-light-raised text-black/30 dark:bg-dark-raised dark:text-white/30'
              : 'bg-brand text-white hover:bg-brand-hover dark:text-dark-primary',
          )}
        >
          <ArrowUp size={16} strokeWidth={1.75} />
        </button>

        {mode === 'multi' && (
          <div className="flex items-center justify-start pt-1">
            <AttachSmall />
          </div>
        )}
      </form>
    </div>
  );
};

export default MessageInput;
