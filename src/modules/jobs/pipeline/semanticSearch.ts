import 'server-only';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import computeSimilarity from '@/lib/utils/computeSimilarity';
import { workspaceDb } from '@/modules/core/db';
import { loadEmbeddingModel, type ModelRef } from '@/modules/core/llm';
import { vacancies } from '../db/schema';
import { fromBlob, toBlob, vacancyText } from './embeddings';

const BATCH = 16;
const LIMIT = 500;
const MIN_SCORE = 0.3;

export type SemanticHit = { id: string; score: number };

export type SemanticResult =
  | { ok: true; hits: SemanticHit[] }
  | { ok: false; error: string };

export const semanticSearch = async (
  query: string,
  model: ModelRef,
): Promise<SemanticResult> => {
  try {
    const embedding = await loadEmbeddingModel(model);
    const [queryVector] = await embedding.embedText([query]);

    const missing = workspaceDb
      .select({
        id: vacancies.id,
        title: vacancies.title,
        company: vacancies.company,
        description: vacancies.description,
      })
      .from(vacancies)
      .where(and(isNull(vacancies.embedding), isNotNull(vacancies.description)))
      .limit(LIMIT)
      .all();

    for (let i = 0; i < missing.length; i += BATCH) {
      const batch = missing.slice(i, i + BATCH);
      const result = await embedding.embedText(
        batch.map((v) => vacancyText(v.title, v.company, v.description ?? '')),
      );

      batch.forEach((row, index) => {
        workspaceDb
          .update(vacancies)
          .set({ embedding: toBlob(result[index]) })
          .where(eq(vacancies.id, row.id))
          .run();
      });
    }

    const rows = workspaceDb
      .select({ id: vacancies.id, embedding: vacancies.embedding })
      .from(vacancies)
      .where(isNotNull(vacancies.embedding))
      .all();

    const hits = rows
      .map((row) => {
        const vector = fromBlob(row.embedding as Uint8Array);
        return {
          id: row.id,
          score:
            vector.length === queryVector.length
              ? computeSimilarity(queryVector, vector)
              : 0,
        };
      })
      .filter((hit) => hit.score >= MIN_SCORE)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40);

    return { ok: true, hits };
  } catch (err) {
    console.error('Semantic search failed:', err);
    return {
      ok: false,
      error: 'Не удалось посчитать эмбеддинги. Проверь модель в /settings',
    };
  }
};
