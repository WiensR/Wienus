import 'server-only';
import { eq, isNull } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { loadEmbeddingModel, type ModelRef } from '@/modules/core/llm';
import { newsItems } from '../db/schema';
import { itemText, toBlob } from './embeddings';

const BATCH = 16;

export const embedNews = async (model: ModelRef): Promise<number> => {
  const missing = workspaceDb
    .select({
      id: newsItems.id,
      title: newsItems.title,
      text: newsItems.text,
    })
    .from(newsItems)
    .where(isNull(newsItems.embedding))
    .limit(200)
    .all();

  if (missing.length === 0) return 0;

  const embedding = await loadEmbeddingModel(model);
  let done = 0;

  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH);
    const result = await embedding.embedText(
      batch.map((row) => itemText(row.title, row.text)),
    );

    batch.forEach((row, index) => {
      workspaceDb
        .update(newsItems)
        .set({ embedding: toBlob(result[index]) })
        .where(eq(newsItems.id, row.id))
        .run();
      done += 1;
    });
  }

  return done;
};
