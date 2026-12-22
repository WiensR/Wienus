import { newsViews, type NewsView } from './types';

export const parseNewsView = (value?: string): NewsView =>
  newsViews.find((view) => view === value) ?? 'unread';

type NewsHrefOptions = {
  feedId?: string;
  view?: NewsView;
  query?: string;
};

export const newsHref = ({
  feedId,
  view = 'unread',
  query,
}: NewsHrefOptions = {}) => {
  const params = new URLSearchParams();
  if (feedId) params.set('feed', feedId);
  if (view !== 'unread') params.set('view', view);
  if (query) params.set('q', query);

  const url = params.toString();
  return url ? `/news?${url}` : '/news';
};
