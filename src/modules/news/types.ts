import type { ModelRef } from '@/modules/core/llm';

export const feedKinds = ['rss', 'telegram', 'topic'] as const;
export type FeedKind = (typeof feedKinds)[number];

export const newsReactions = ['none', 'like', 'dislike'] as const;
export type NewsReaction = (typeof newsReactions)[number];

export const newsViews = ['unread', 'all', 'ranked', 'liked', 'saved'] as const;
export type NewsView = (typeof newsViews)[number];

export type NewsFeed = {
  id: string;
  kind: FeedKind;
  title: string;
  url: string;
  error: string | null;
  checkedAt: string | null;
};

export type NewsItem = {
  id: string;
  feedId: string;
  feedTitle: string;
  title: string;
  url: string;
  text: string;
  imageUrl: string | null;
  publishedAt: string;
  readAt: string | null;
  reaction: NewsReaction;
  savedAt: string | null;
  rank: number | null;
};

export type DigestItem = {
  itemId: string;
  title: string;
  url: string;
  feedTitle: string;
  note: string;
};

export type NewsDigest = {
  id: string;
  createdAt: string;
  items: DigestItem[];
};

export type NewsSettings = {
  digestModel: ModelRef | null;
  lastDigestAt: string | null;
  embedModel: ModelRef | null;
};
