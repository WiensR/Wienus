import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import { companies } from '../db/schema';
import type { CompanyInfo } from '../types';

export const getCompanies = (): Record<string, CompanyInfo> =>
  Object.fromEntries(
    workspaceDb
      .select()
      .from(companies)
      .all()
      .map((row) => [
        row.id,
        {
          name: row.name,
          summary: row.summary,
          sources: row.sources,
          fetchedAt: row.fetchedAt,
        } satisfies CompanyInfo,
      ]),
  );
