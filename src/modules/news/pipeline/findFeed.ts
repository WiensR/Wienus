import 'server-only';
import { getChannelName, isTelegram } from '@/modules/core/links';
import { findFeedUrl } from '@/modules/core/rss';
import type { FeedKind } from '../types';

type FoundFeed = { kind: FeedKind; url: string; title: string };

export const findFeed = async (url: URL): Promise<FoundFeed | null> => {
  if (isTelegram(url)) {
    const name = getChannelName(url);
    if (!name) return null;

    return {
      kind: 'telegram',
      url: `https://t.me/${name.toLowerCase()}`,
      title: `@${name}`,
    };
  }

  const feedUrl = await findFeedUrl(url.href);
  if (!feedUrl) return null;

  return { kind: 'rss', url: feedUrl, title: url.hostname };
};
