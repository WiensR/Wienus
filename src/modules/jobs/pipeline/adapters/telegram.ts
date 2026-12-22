import 'server-only';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { fetchChannelPosts } from '@/modules/core/telegram';
import { jobSources } from '../../db/schema';
import type { Adapter } from './types';

export const telegramAdapter: Adapter = async (source) => {
  const posts = await fetchChannelPosts(source.url);
  if (posts.length === 0) return null;

  return posts
    .filter((post) => post.id > source.lastPostId)
    .sort((a, b) => a.id - b.id)
    .map((post) => ({
      url: post.url,
      preview: post.text,
      publishedAt: post.publishedAt,
      source: source.title,
      loadText: async () => post.text,
      markDone: () => {
        workspaceDb
          .update(jobSources)
          .set({ lastPostId: post.id })
          .where(eq(jobSources.id, source.id))
          .run();
      },
    }));
};
