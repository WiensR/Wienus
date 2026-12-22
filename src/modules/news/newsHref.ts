import { newsViews, type NewsView } from './types';

export const parseNewsView = (value?: string): NewsView =>
  newsViews.find((view) => view === value) ?? 'unread';

export const newsHref = (feedId?: string, view: NewsView = 'unread') => {
  const params = new URLSearchParams();
  if (feedId) params.set('feed', feedId);
  if (view !== 'unread') params.set('view', view);

  const query = params.toString();
  return query ? `/news?${query}` : '/news';
};
