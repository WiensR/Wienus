import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const wsSettings = sqliteTable('ws_settings', {
  id: integer('id').primaryKey(),
  chatModel: text('chat_model'),
  embeddingModel: text('embedding_model'),
});
