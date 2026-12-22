import 'server-only';
import { JSDOM } from 'jsdom';

const NOISE = 'script, style, noscript, template, svg, nav, footer';
const BLOCKS = 'p, div, li, br, h1, h2, h3, h4, section, tr';

export const fetchText = async (url: string) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  return res.text();
};

export const fetchHtml = async (url: string) =>
  JSDOM.fragment(await fetchText(url));

export const fetchPageText = async (url: string) => {
  try {
    const page = await fetchHtml(url);
    page.querySelectorAll(NOISE).forEach((el) => el.remove());
    page.querySelectorAll(BLOCKS).forEach((el) => el.after('\n'));
    page.querySelectorAll('a, span').forEach((el) => el.after(' '));

    const text = (page.querySelector('main') ?? page).textContent ?? '';

    return text
      .replace(/[^\S\n]+/g, ' ')
      .replace(/\s*\n\s*/g, '\n')
      .trim();
  } catch (err) {
    console.error(`Failed to fetch ${url}:`, err);
    return null;
  }
};
