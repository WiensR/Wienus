import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const wsSettings = sqliteTable('ws_settings', {
  id: integer('id').primaryKey(),
  chatModel: text('chat_model'),
  embeddingModel: text('embedding_model'),
});
export const notifySettings = sqliteTable('notify_settings', {
  id: integer('id').primaryKey(),
  telegramToken: text('telegram_token'),
  telegramChatId: text('telegram_chat_id'),
  lastJobNotifyAt: text('last_job_notify_at'),
  lastDueNotifyAt: text('last_due_notify_at'),
  lastUpdateId: integer('last_update_id'),
});
