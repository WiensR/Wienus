'use server';

import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { companies } from '../db/schema';
import { searchCompany } from './search';
import { normalizeCompany } from './normalize';
import { NO_COMPANY, type CompanyInfo } from '../types';

const TTL = 30 * 24 * 60 * 60 * 1000;

export type CompanyResult =
  | { ok: true; company: CompanyInfo }
  | { ok: false; error: string };

export const enrichCompany = async (name: string): Promise<CompanyResult> => {
  const parsed = z
    .string()
    .trim()
    .min(2, 'Название слишком короткое')
    .safeParse(name);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }
  if (parsed.data === NO_COMPANY) {
    return { ok: false, error: 'Компания не указана' };
  }

  const id = normalizeCompany(parsed.data);
  const cached = workspaceDb
    .select()
    .from(companies)
    .where(eq(companies.id, id))
    .get();

  if (cached && Date.now() - Date.parse(cached.fetchedAt) < TTL) {
    return {
      ok: true,
      company: {
        name: cached.name,
        summary: cached.summary,
        sources: cached.sources,
        fetchedAt: cached.fetchedAt,
      },
    };
  }

  try {
    const sources = await searchCompany(parsed.data);

    if (sources.length === 0) {
      return { ok: false, error: 'Поиск ничего не нашёл про эту компанию' };
    }

    const summary = sources
      .filter((source) => source.content)
      .map((source) => `• ${source.content}`)
      .join('\n')
      .slice(0, 2000);

    const fetchedAt = new Date().toISOString();
    const company: CompanyInfo = {
      name: parsed.data,
      summary,
      sources,
      fetchedAt,
    };

    workspaceDb
      .insert(companies)
      .values({ id, ...company })
      .onConflictDoUpdate({ target: companies.id, set: company })
      .run();

    return { ok: true, company };
  } catch (err) {
    console.error('Company enrichment failed:', err);
    return { ok: false, error: 'Поиск не ответил, попробуй позже' };
  }
};
