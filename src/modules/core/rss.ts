import 'server-only';
import { JSDOM } from 'jsdom';
import { fetchText } from './fetchPage';

const ITEM_LINK = 'link:not([rel]), link[rel="alternate"]';
const PAGE_FEED =
  'link[type="application/rss+xml"], link[type="application/atom+xml"]';

export type FeedItem = {
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  imageUrl?: string | null;
};

const readImage = (item: Element, fragment: DocumentFragment) => {
  const enclosure = item.getElementsByTagName('enclosure')[0];
  const media = item.getElementsByTagName('media:content')[0];
  const thumb = item.getElementsByTagName('media:thumbnail')[0];

  const candidates = [
    enclosure?.getAttribute('type')?.startsWith('image/')
      ? enclosure.getAttribute('url')
      : null,
    media?.getAttribute('url') ?? null,
    thumb?.getAttribute('url') ?? null,
    fragment.querySelector('img')?.getAttribute('src') ?? null,
  ];

  return candidates.find((src) => src && /^https?:\/\//.test(src)) ?? null;
};

export const fetchFeed = async (feedUrl: string): Promise<FeedItem[]> => {
  const xml = await fetchText(feedUrl);
  const { document } = new JSDOM(xml.trim(), { contentType: 'text/xml' })
    .window;

  return [...document.querySelectorAll('item, entry')].flatMap((item) => {
    const read = (selector: string) =>
      item.querySelector(selector)?.textContent?.trim() ?? '';

    const href = item.querySelector(ITEM_LINK)?.getAttribute('href');
    const url = href ?? read('link');
    const date = Date.parse(read('pubDate, published, updated'));
    if (!/^https?:\/\//.test(url)) return [];

    const html = read('description, summary, content');
    const fragment = JSDOM.fragment(html);

    return {
      url,
      title: read('title'),
      description: fragment.textContent?.trim() ?? '',
      publishedAt: new Date(date || Date.now()).toISOString(),
      imageUrl: readImage(item, fragment),
    };
  });
};

export const findFeedUrl = async (pageUrl: string) => {
  const text = await fetchText(pageUrl);
  if (/<(rss|feed)[\s>]/i.test(text.slice(0, 1000))) return pageUrl;

  const link = JSDOM.fragment(text).querySelector(PAGE_FEED);
  const href = link?.getAttribute('href');
  return href ? new URL(href, pageUrl).href : null;
};
