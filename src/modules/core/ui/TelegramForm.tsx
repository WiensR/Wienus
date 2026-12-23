'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { findChatId, saveTelegram, sendTelegramTest } from '../notify/actions';

type TelegramFormProps = {
  initialToken: string;
  initialChatId: string;
};

const fieldClass =
  'mt-1 w-full rounded-lg border border-light-200 bg-white px-2 py-1.5 text-sm text-black dark:border-dark-200 dark:bg-dark-200 dark:text-white';

const buttonClass =
  'rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200';

const TelegramForm = ({ initialToken, initialChatId }: TelegramFormProps) => {
  const [pending, startTransition] = useTransition();
  const [token, setToken] = useState(initialToken);
  const [chatId, setChatId] = useState(initialChatId);

  const run = (
    action: () => Promise<{ ok: true } | { ok: false; error: string }>,
    success: string,
  ) => {
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) toast.success(success);
        else toast.error(result.error);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  const save = () => run(() => saveTelegram({ token, chatId }), 'Сохранено');

  const detect = () =>
    run(async () => {
      const result = await findChatId(token);
      if (result.ok) setChatId(result.chatId);
      return result;
    }, 'Chat id найден');

  const test = () => run(() => sendTelegramTest(), 'Сообщение отправлено');

  return (
    <div className="flex flex-col gap-3">
      <label className="block text-sm text-black/70 dark:text-white/70">
        Токен бота (от @BotFather)
        <input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="123456:ABC-DEF…"
          className={fieldClass}
        />
      </label>

      <label className="block text-sm text-black/70 dark:text-white/70">
        Chat id
        <input
          value={chatId}
          onChange={(e) => setChatId(e.target.value)}
          placeholder="483920174"
          className={fieldClass}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className={buttonClass}
        >
          Сохранить
        </button>
        <button
          type="button"
          onClick={detect}
          disabled={pending}
          className={buttonClass}
        >
          Узнать chat id
        </button>
        <button
          type="button"
          onClick={test}
          disabled={pending}
          className={buttonClass}
        >
          Проверить
        </button>
      </div>
    </div>
  );
};

export default TelegramForm;
