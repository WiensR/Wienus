import 'server-only';
import { workspaceDb } from '@/modules/core/db';
import { companies } from '../db/schema';
import type { CompanyInfo } from '../types';
import { desc } from 'drizzle-orm';
import { companyLeads } from '../db/schema';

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

export const getLeads = () =>
  workspaceDb
    .select()
    .from(companyLeads)
    .orderBy(desc(companyLeads.createdAt))
    .all();
