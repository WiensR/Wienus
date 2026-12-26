import 'server-only';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { glossaryTerms } from './schema';

export const glossaryKey = (value: string) =>
  value.trim().replace(/\s+/g, ' ').toLowerCase();

export const findTerm = (term: string) =>
  workspaceDb
    .select()
    .from(glossaryTerms)
    .where(eq(glossaryTerms.term, glossaryKey(term)))
    .get() ?? null;

export const saveTerm = (term: string, definition: string, source: string) =>
  workspaceDb
    .insert(glossaryTerms)
    .values({
      id: crypto.randomUUID(),
      term: glossaryKey(term),
      definition,
      source,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing()
    .run();
