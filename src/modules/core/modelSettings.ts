import 'server-only';
import { workspaceDb } from './db';
import { wsSettings } from './db/schema';
import type { ModelRef } from './llm';

export type ModelSettings = {
  chatModel: ModelRef | null;
  embeddingModel: ModelRef | null;
};

const parse = (value: string | null | undefined): ModelRef | null => {
  if (!value) return null;
  try {
    return JSON.parse(value) as ModelRef;
  } catch {
    return null;
  }
};

export const getModelSettings = (): ModelSettings => {
  const row = workspaceDb.select().from(wsSettings).get();

  return {
    chatModel: parse(row?.chatModel),
    embeddingModel: parse(row?.embeddingModel),
  };
};

export const saveModelSettings = (values: {
  chatModel?: string | null;
  embeddingModel?: string | null;
}) =>
  workspaceDb
    .insert(wsSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: wsSettings.id, set: values })
    .run();
