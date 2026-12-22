import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { fetchChannelPosts, type ChannelPost } from '@/modules/core/telegram';
import { jobSources, vacancies } from '../db/schema';
import type { CollectResult } from '../types';
import { createVacancy } from './createVacancy';
import { isSameText } from './isSameText';

const KEYWORDS = /front-?\s?end|фронт|vue|nuxt/i;
const isRelevant = (text: string) => text.length >= 100 && KEYWORDS.test(text);

const getRecentTexts = () =>
  workspaceDb
    .select({ text: vacancies.description })
    .from(vacancies)
    .orderBy(desc(vacancies.createdAt))
    .limit(500)
    .all()
    .map((row) => row.text ?? '');

const skipBadAnswer = (err: unknown) => {
  if (!String(err).includes('Error parsing response')) throw err;

  console.error('Skipped a post, bad model answer:', err);
  return null;
};

export const collectChannel = async (
  id: string,
  model: ModelRef,
): Promise<CollectResult> => {
  const source = workspaceDb
    .select()
    .from(jobSources)
    .where(eq(jobSources.id, id))
    .get();

  if (source?.kind !== 'telegram') {
    return { ok: false, error: 'Это не публичный канал' };
  }

  const update = (values: Partial<typeof jobSources.$inferInsert>) =>
    workspaceDb
      .update(jobSources)
      .set(values)
      .where(eq(jobSources.id, id))
      .run();

  let posts: ChannelPost[];

  try {
    posts = await fetchChannelPosts(source.url);
  } catch (err) {
    console.error(`Failed to read ${source.url}:`, err);
    return { ok: false, error: `${source.title}: канал не открылся` };
  }

  if (posts.length === 0) {
    return { ok: false, error: `${source.title}: постов не видно` };
  }

  const fresh = posts
    .filter((post) => post.id > source.lastPostId)
    .sort((a, b) => a.id - b.id);
  const knownTexts = getRecentTexts();
  let added = 0;

  try {
    for (const post of fresh) {
      const isKnown = knownTexts.some((text) => isSameText(text, post.text));

      if (isRelevant(post.text) && !isKnown) {
        const vacancyId = await createVacancy(
          { ...post, source: source.title },
          model,
        ).catch(skipBadAnswer);

        if (vacancyId) {
          added += 1;
          knownTexts.push(post.text);
        }
      }

      update({ lastPostId: post.id });
    }
  } catch (err) {
    console.error(`Failed to parse posts of ${source.url}:`, err);
    return {
      ok: false,
      error: `${source.title}: модель не отвечает, добавлено ${added}`,
    };
  }

  update({ checkedAt: new Date().toISOString() });
  return { ok: true, added };
};
