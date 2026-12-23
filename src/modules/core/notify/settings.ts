import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import { notifySettings } from '@/modules/core/db/schema';

export type NotifySettings = {
  telegramToken: string | null;
  telegramChatId: string | null;
  lastJobNotifyAt: string | null;
  lastDueNotifyAt: string | null;
  lastUpdateId: number | null;
};

export const getNotifySettings = (): NotifySettings => {
  const row = workspaceDb.select().from(notifySettings).get();

  return {
    telegramToken: row?.telegramToken ?? null,
    telegramChatId: row?.telegramChatId ?? null,
    lastJobNotifyAt: row?.lastJobNotifyAt ?? null,
    lastDueNotifyAt: row?.lastDueNotifyAt ?? null,
    lastUpdateId: row?.lastUpdateId ?? null,
  };
};
export const saveNotifySettings = (values: Partial<NotifySettings>) =>
  workspaceDb
    .insert(notifySettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: notifySettings.id, set: values })
    .run();
