import 'server-only';
import { searchSearxng } from '@/lib/searxng';
import type { CompanyLead } from '../types';

const LIMIT = 12;

const AGGREGATORS = [
  'hh.ru',
  'hh.kz',
  'career.habr.com',
  'habr.com',
  'trudvsem.ru',
  'superjob.ru',
  'rabota.ru',
  'avito.ru',
];

const JUNK = [
  't.me',
  'telegram.me',
  'youtube.com',
  'youtu.be',
  'vk.com',
  'ok.ru',
  'dzen.ru',
  'wikipedia.org',
];

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
};

const isBlocked = (host: string, list: string[]) =>
  list.some((d) => host === d || host.endsWith(`.${d}`));

const runSearch = async (query: string) => {
  const first = await searchSearxng(query);
  console.log(`Company lead «${query}» general: ${first.results.length}`);
  if (first.results.length > 0) return first.results;

  const second = await searchSearxng(query, { categories: ['news'] });
  console.log(`Company lead «${query}» news: ${second.results.length}`);
  return second.results;
};

export const findCompanies = async (query: string): Promise<CompanyLead[]> => {
  const base = query.trim();
  if (!base) return [];

  const queries = [
    `${base} вакансии`,
    `${base} карьера`,
    `${base} компания разработка`,
  ];

  const found = await Promise.all(
    queries.map(async (q) => {
      try {
        return await runSearch(q);
      } catch (err) {
        console.warn(`Company lead search «${q}» failed:`, err);
        return [];
      }
    }),
  );

  const seen = new Set<string>();
  const leads: CompanyLead[] = [];

  for (const item of found.flat()) {
    if (!item.url || !item.title) continue;

    const host = hostOf(item.url);
    if (!host) continue;
    if (isBlocked(host, AGGREGATORS) || isBlocked(host, JUNK)) continue;
    if (seen.has(host)) continue;

    seen.add(host);
    leads.push({
      title: item.title,
      url: item.url,
      snippet: (item.content ?? '').trim(),
      source: host,
    });
  }

  return leads.slice(0, LIMIT);
};
