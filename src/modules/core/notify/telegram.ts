import 'server-only';
import { getNotifySettings } from './settings';

const API = 'https://api.telegram.org';

const call = async <T>(
  token: string,
  method: string,
  body: unknown,
): Promise<T> => {
  const res = await fetch(`${API}/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data?.description ?? `HTTP ${res.status}`);
  }
  return data.result as T;
};

export const sendTelegramMessage = async (text: string) => {
  const { telegramToken, telegramChatId } = getNotifySettings();
  if (!telegramToken || !telegramChatId) return false;

  await call(telegramToken, 'sendMessage', {
    chat_id: telegramChatId,
    text,
    disable_web_page_preview: true,
  });
  return true;
};

type Update = {
  message?: { chat?: { id?: number } };
  edited_message?: { chat?: { id?: number } };
};

export const detectChatId = async (token: string): Promise<string | null> => {
  const updates = await call<Update[]>(token, 'getUpdates', {
    limit: 10,
    timeout: 0,
  });

  for (const update of [...updates].reverse()) {
    const id = update.message?.chat?.id ?? update.edited_message?.chat?.id;
    if (id) return String(id);
  }
  return null;
};
