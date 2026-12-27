'use server';

import { desc, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { workspaceDb } from '@/modules/core/db';
import { discoverSaved } from './db/schema';

export type SavedDiscover = {
  id: number;
  url: string;
  title: string;
  content: string;
  thumbnail: string;
  savedAt: string;
};

const saveSchema = z.object({
  url: z.string().min(1),
  title: z.string(),
  content: z.string(),
  thumbnail: z.string(),
});

export const toggleSavedDiscover = async (
  input: z.infer<typeof saveSchema>,
): Promise<{ saved: boolean }> => {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }
  const { url } = parsed.data;

  const existing = workspaceDb
    .select({ id: discoverSaved.id })
    .from(discoverSaved)
    .where(eq(discoverSaved.url, url))
    .get();

  if (existing) {
    workspaceDb.delete(discoverSaved).where(eq(discoverSaved.url, url)).run();
    revalidatePath('/library');
    return { saved: false };
  }

  workspaceDb
    .insert(discoverSaved)
    .values({
      ...parsed.data,
      savedAt: new Date().toISOString(),
    })
    .onConflictDoUpdate({
      target: discoverSaved.url,
      set: {
        title: parsed.data.title,
        content: parsed.data.content,
        thumbnail: parsed.data.thumbnail,
        savedAt: new Date().toISOString(),
      },
    })
    .run();

  revalidatePath('/library');
  return { saved: true };
};

export const getSavedDiscover = async (): Promise<SavedDiscover[]> => {
  return workspaceDb
    .select()
    .from(discoverSaved)
    .orderBy(desc(discoverSaved.savedAt))
    .all();
};

export const getSavedDiscoverUrls = async (): Promise<string[]> => {
  return workspaceDb
    .select({ url: discoverSaved.url })
    .from(discoverSaved)
    .all()
    .map((row) => row.url);
};

export const removeSavedDiscover = async (url: string) => {
  workspaceDb
    .delete(discoverSaved)
    .where(eq(discoverSaved.url, z.string().parse(url)))
    .run();
  revalidatePath('/library');
};
