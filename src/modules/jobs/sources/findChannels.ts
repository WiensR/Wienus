import 'server-only';
import { searchSearxng } from '@/lib/searxng';
import { workspaceDb } from '@/modules/core/db';
import { jobSources } from '../db/schema';
import type { ChannelLead } from '../types';

const LIMIT = 25;
const CHANNEL = /^https?:\/\/t\.me\/(?:s\/)?([A-Za-z0-9_]{4,32})/i;

const RESERVED = new Set(['joinchat', 'share', 'proxy', 'iv', 'addstickers']);

const searchWithFallback = async (query: string) => {
  const first = await searchSearxng(query);
  if (first.results.length > 0) return first.results;

  const second = await searchSearxng(query, { categories: ['news'] });
  return second.results;
};

export const findChannels = async (query: string): Promise<ChannelLead[]> => {
  const base = query.trim();
  if (!base) return [];

  const existing = new Set(
    workspaceDb
      .select({ url: jobSources.url })
      .from(jobSources)
      .all()
      .map((source) => source.url),
  );

  const queries = [
    { q: `site:t.me вакансии ${base}` },
    { q: `site:t.me вакансии ${base}`, page: 2 },
    { q: `site:t.me ${base}` },
    { q: `telegram канал вакансии ${base}` },
    { q: `t.me ${base} вакансии удалённо` },
  ];

  const found = await Promise.all(
    queries.map(async ({ q, page }) => {
      try {
        const first = await searchSearxng(
          q,
          page ? { pageno: page } : undefined,
        );
        if (first.results.length > 0) return first.results;
        const second = await searchSearxng(q, { categories: ['news'] });
        return second.results;
      } catch (err) {
        console.warn(`Channel search «${q}» failed:`, err);
        return [];
      }
    }),
  );

  const byName = new Map<string, ChannelLead>();

  for (const item of found.flat()) {
    if (!item.url || !item.title) continue;

    const match = item.url.match(CHANNEL);
    if (!match) continue;

    const username = match[1];
    if (RESERVED.has(username.toLowerCase())) continue;

    const key = username.toLowerCase();
    if (byName.has(key)) continue;

    const url = `https://t.me/${key}`;

    byName.set(key, {
      username,
      url,
      title: item.title,
      snippet: (item.content ?? '').trim(),
      already: existing.has(url),
    });
  }

  return [...byName.values()].slice(0, LIMIT);
};
