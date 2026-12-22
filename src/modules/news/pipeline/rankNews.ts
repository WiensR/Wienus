import 'server-only';
import { eq } from 'drizzle-orm';
import computeSimilarity from '@/lib/utils/computeSimilarity';
import { workspaceDb } from '@/modules/core/db';
import { loadEmbeddingModel, type ModelRef } from '@/modules/core/llm';
import type { SaveResult } from '@/modules/core/types';
import { newsItems } from '../db/schema';
import { fromBlob, toBlob } from './embeddings';

const BATCH = 16;
const LIMIT = 500;

const itemText = (title: string, text: string) =>
  `${title}. ${text.slice(0, 300)}`;

const average = (vectors: number[][]) => {
  const sum = new Array(vectors[0].length).fill(0);
  for (const vector of vectors) {
    vector.forEach((value, i) => (sum[i] += value));
  }
  return sum.map((value) => value / vectors.length);
};

const DISLIKE_WEIGHT = 0.5;

const buildTaste = (liked: number[][], disliked: number[][]) => {
  const taste = average(liked);
  const negative = disliked.filter((vector) => vector.length === taste.length);
  if (negative.length === 0) return taste;

  const mean = average(negative);
  return taste.map((value, i) => value - mean[i] * DISLIKE_WEIGHT);
};

export const rankNews = async (model: ModelRef): Promise<SaveResult> => {
  const rows = workspaceDb
    .select({
      id: newsItems.id,
      title: newsItems.title,
      text: newsItems.text,
      reaction: newsItems.reaction,
      savedAt: newsItems.savedAt,
      embedding: newsItems.embedding,
    })
    .from(newsItems)
    .limit(LIMIT)
    .all();

  const liked = rows.filter((row) => row.reaction === 'like' || row.savedAt);

  const disliked = rows.filter(
    (row) => row.reaction === 'dislike' && !row.savedAt,
  );

  if (liked.length === 0) {
    return {
      ok: false,
      error: 'Лайкни или сохрани несколько новостей — по ним соберём интересы',
    };
  }

  try {
    const embedding = await loadEmbeddingModel(model);
    const vectors = new Map<string, number[]>();

    for (const row of rows) {
      if (row.embedding)
        vectors.set(row.id, fromBlob(row.embedding as Uint8Array));
    }

    const missing = rows.filter((row) => !vectors.has(row.id));

    for (let i = 0; i < missing.length; i += BATCH) {
      const batch = missing.slice(i, i + BATCH);
      const result = await embedding.embedText(
        batch.map((row) => itemText(row.title, row.text)),
      );

      batch.forEach((row, index) => {
        const vector = result[index];
        vectors.set(row.id, vector);

        workspaceDb
          .update(newsItems)
          .set({ embedding: toBlob(vector) })
          .where(eq(newsItems.id, row.id))
          .run();
      });
    }

    const likedVectors = liked
      .map((row) => vectors.get(row.id))
      .filter((vector): vector is number[] => Boolean(vector));

    if (likedVectors.length === 0) {
      return {
        ok: false,
        error: 'Не удалось посчитать эмбеддинги для лайкнутых новостей',
      };
    }

    const dislikedVectors = disliked
      .map((row) => vectors.get(row.id))
      .filter((vector): vector is number[] => Boolean(vector));

    const taste = buildTaste(likedVectors, dislikedVectors);

    for (const row of rows) {
      const vector = vectors.get(row.id);
      if (!vector || vector.length !== taste.length) continue;

      const rank = Math.round(computeSimilarity(taste, vector) * 100);

      workspaceDb
        .update(newsItems)
        .set({ rank })
        .where(eq(newsItems.id, row.id))
        .run();
    }

    return { ok: true };
  } catch (err) {
    console.error('Failed to rank news:', err);
    return {
      ok: false,
      error: 'Не удалось посчитать интересы. Проверь модель эмбеддингов',
    };
  }
};
