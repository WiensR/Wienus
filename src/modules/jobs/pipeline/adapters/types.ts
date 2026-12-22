import type { jobSources } from '../../db/schema';

export type SourceRow = typeof jobSources.$inferSelect;

export type NewPost = {
  url: string;
  preview: string; // по нему решаем, стоит ли читать целиком
  publishedAt: string;
  source: string;
  loadText: () => Promise<string | null>;
  markDone: () => void;
};

// null значит, что источник открылся, но прочитать его нельзя
export type Adapter = (source: SourceRow) => Promise<NewPost[] | null>;
