import 'server-only';
import { JSDOM } from 'jsdom';
import { fetchText } from './fetchPage';

export type FeedItem = {
  url: string;
  title: string;
  description: string;
  publishedAt: string;
};

export const fetchFeed = async (feedUrl: string): Promise<FeedItem[]> => {
  const xml = await fetchText(feedUrl);
  const { document } = new JSDOM(xml, { contentType: 'text/xml' }).window;

  return [...document.querySelectorAll('item')].flatMap((item) => {
    const read = (tag: string) =>
      item.querySelector(tag)?.textContent?.trim() ?? '';

    const url = read('link');
    const date = Date.parse(read('pubDate'));
    if (!/^https?:\/\//.test(url)) return [];

    return {
      url,
      title: read('title'),
      description: JSDOM.fragment(read('description')).textContent ?? '',
      publishedAt: new Date(date || Date.now()).toISOString(),
    };
  });
};
