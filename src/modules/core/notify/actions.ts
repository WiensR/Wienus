'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { SaveResult } from '../types';
import { saveNotifySettings } from './settings';
import { detectChatId, sendTelegramMessage } from './telegram';

const schema = z.object({
  token: z.string().trim().max(200),
  chatId: z.string().trim().max(40),
});

export const saveTelegram = async (
  input: z.infer<typeof schema>,
): Promise<SaveResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const { token, chatId } = parsed.data;

  if (!token) {
    saveNotifySettings({ telegramToken: null, telegramChatId: null });
    revalidatePath('/settings');
    return { ok: true };
  }

  if (token.length < 20 || !token.includes(':')) {
    return { ok: false, error: 'Токен выглядит как 123456:ABC-DEF…' };
  }

  saveNotifySettings({ telegramToken: token, telegramChatId: chatId || null });
  revalidatePath('/settings');
  return { ok: true };
};

export type ChatIdResult =
  | { ok: true; chatId: string }
  | { ok: false; error: string };

export const findChatId = async (token: string): Promise<ChatIdResult> => {
  const trimmed = token.trim();
  if (!trimmed) return { ok: false, error: 'Сначала вставь токен' };

  try {
    const chatId = await detectChatId(trimmed);
    if (!chatId) {
      return { ok: false, error: 'Напиши боту /start в Telegram и повтори' };
    }
    return { ok: true, chatId };
  } catch (err) {
    console.warn('Telegram getUpdates failed:', err);
    return { ok: false, error: 'Telegram не ответил — проверь токен' };
  }
};

export const sendTelegramTest = async (): Promise<SaveResult> => {
  try {
    const sent = await sendTelegramMessage('Wienus на связи ✅');
    if (!sent) return { ok: false, error: 'Сначала сохрани токен и chat id' };
    return { ok: true };
  } catch (err) {
    console.warn('Telegram sendMessage failed:', err);
    return {
      ok: false,
      error: 'Telegram не принял сообщение — проверь токен и chat id',
    };
  }
};
