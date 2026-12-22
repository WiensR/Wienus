export const feedKinds = ['rss', 'telegram', 'topic'] as const;
export type FeedKind = (typeof feedKinds)[number];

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
  publishedAt: string;
  readAt: string | null;
};
