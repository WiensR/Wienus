import 'server-only';
import { searchSearxng } from '@/lib/searxng';
import type { CompanySource } from '../types';

type RawResult = {
  title?: string | null;
  url?: string | null;
  content?: string | null;
};

const pick = (results: RawResult[]): CompanySource[] =>
  results
    .filter((r): r is { title: string; url: string; content?: string | null } =>
      Boolean(r.title && r.url),
    )
    .slice(0, 5)
    .map((r) => ({
      title: r.title,
      url: r.url,
      content: (r.content ?? '').trim(),
    }));

export const searchCompany = async (name: string): Promise<CompanySource[]> => {
  const attempts: { query: string; categories?: string[] }[] = [
    { query: `${name} отзывы сотрудников` },
    { query: name },
    { query: name, categories: ['news'] },
  ];

  for (const attempt of attempts) {
    try {
      const { results } = await searchSearxng(
        attempt.query,
        attempt.categories ? { categories: attempt.categories } : undefined,
      );
      console.log(
        `Company search «${attempt.query}» (${attempt.categories?.join(',') ?? 'general'}): ${results.length}`,
      );

      const picked = pick(results);
      if (picked.length > 0) return picked;
    } catch (err) {
      console.warn(`Company search «${attempt.query}» failed:`, err);
    }
  }

  return [];
};
