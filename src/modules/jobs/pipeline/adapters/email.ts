import 'server-only';
import { JSDOM } from 'jsdom';
import { inArray } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { fetchPageText } from '@/modules/core/fetchPage';
import { readLetters } from '@/modules/core/mail';
import { jobSeen } from '../../db/schema';
import type { Adapter, NewPost } from './types';

const DAYS = 30;
const PAUSE = 1000;
const TAIL = /\n(Смотреть ещё вакансии|Похожие вакансии)[\s\S]*$/;
const BUTTON = /^посмотреть вакансии$/i;
const VACANCY = /\/vacancy\/(\d+)/;
const HH_HOST = /(^|\.)hh\.ru$/i;

type Found = {
  url: string;
  title: string;
  subject: string;
  publishedAt: string;
};

const loadPage = async (url: string) => {
  await new Promise((resolve) => setTimeout(resolve, PAUSE));
  const text = await fetchPageText(url);
  return text?.replace(TAIL, '') ?? null;
};

const toVacancyUrl = (raw: string) => {
  const match = raw.match(VACANCY);
  return match ? `https://hh.ru/vacancy/${match[1]}` : null;
};

const vacancyUrl = (href: string) => {
  const raw = href.trim();
  if (!URL.canParse(raw)) return null;

  const url = new URL(raw);
  if (!HH_HOST.test(url.hostname)) return null;

  const direct = toVacancyUrl(url.pathname);
  if (direct) return direct;

  for (const value of url.searchParams.values()) {
    const found = toVacancyUrl(value);
    if (found) return found;
  }

  return null;
};

const findVacancies = (
  html: string,
  subject: string,
  publishedAt: string,
): Found[] => {
  const doc = new JSDOM(html).window.document;
  const found = new Map<string, Found>();

  doc.querySelectorAll('a[href]').forEach((el) => {
    const url = vacancyUrl(el.getAttribute('href') ?? '');
    if (!url) return;

    const title = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const known = found.get(url);

    if (known) {
      if (!known.title && title && !BUTTON.test(title)) known.title = title;
      return;
    }

    found.set(url, {
      url,
      title: BUTTON.test(title) ? '' : title,
      subject,
      publishedAt,
    });
  });

  return [...found.values()].filter((item) => item.title !== '');
};

export const emailAdapter: Adapter = async (source) => {
  const letters = await readLetters(source.url, DAYS);
  const posts = letters.flatMap((letter) =>
    findVacancies(letter.html, letter.subject, letter.date),
  );
  if (posts.length === 0) return [];

  const seen = workspaceDb
    .select()
    .from(jobSeen)
    .where(
      inArray(
        jobSeen.url,
        posts.map((post) => post.url),
      ),
    )
    .all()
    .map((row) => row.url);

  return posts
    .filter((post) => !seen.includes(post.url))
    .map(
      (post): NewPost => ({
        url: post.url,
        preview: `${post.title}\n${post.subject}`,
        publishedAt: post.publishedAt,
        source: source.title,
        loadText: () => loadPage(post.url),
        markDone: () => {
          workspaceDb
            .insert(jobSeen)
            .values({ url: post.url, seenAt: new Date().toISOString() })
            .onConflictDoNothing()
            .run();
        },
      }),
    );
};
