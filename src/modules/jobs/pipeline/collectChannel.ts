import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import type { ModelRef } from '@/modules/core/llm';
import { jobSources, vacancies } from '../db/schema';
import type { CollectResult, SourceKind } from '../types';
import { rssAdapter } from './adapters/rss';
import { telegramAdapter } from './adapters/telegram';
import { emailAdapter } from './adapters/email';
import type { Adapter, NewPost } from './adapters/types';
import { createVacancy } from './createVacancy';
import { isSameText } from './isSameText';

const KEYWORDS = /front-?\s?end|фронт|vue|nuxt/i;
const MIN_LENGTH = 100;

const ADAPTERS: Record<SourceKind, Adapter | null> = {
  telegram: telegramAdapter,
  rss: rssAdapter,
  email: emailAdapter,
  manual: null,
};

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

  const adapter = source && ADAPTERS[source.kind];
  if (!adapter) {
    return { ok: false, error: 'Этот источник проверяется вручную' };
  }

  let posts: NewPost[] | null;

  try {
    posts = await adapter(source);
  } catch (err) {
    console.error(`Failed to read ${source.url}:`, err);
    return { ok: false, error: `${source.title}: источник не открылся` };
  }

  if (!posts) return { ok: false, error: `${source.title}: постов не видно` };

  const knownTexts = getRecentTexts();
  let added = 0;

  try {
    for (const post of posts) {
      if (KEYWORDS.test(post.preview)) {
        const text = await post.loadText();
        if (text === null) continue;

        const isKnown = knownTexts.some((known) => isSameText(known, text));

        if (text.length >= MIN_LENGTH && !isKnown) {
          const { url, source: name, publishedAt } = post;
          const vacancyId = await createVacancy(
            { text, url, source: name, publishedAt },
            model,
          ).catch(skipBadAnswer);

          if (vacancyId) {
            added += 1;
            knownTexts.push(text);
          }
        }
      }

      post.markDone();
    }
  } catch (err) {
    console.error(`Failed to parse posts of ${source.url}:`, err);
    return {
      ok: false,
      error: `${source.title}: модель не отвечает, добавлено ${added}`,
    };
  }

  workspaceDb
    .update(jobSources)
    .set({ checkedAt: new Date().toISOString() })
    .where(eq(jobSources.id, id))
    .run();

  return { ok: true, added };
};
