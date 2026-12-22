export const newsHref = (feedId?: string, showAll = false) => {
  const params = new URLSearchParams();
  if (feedId) params.set('feed', feedId);
  if (showAll) params.set('view', 'all');

  const query = params.toString();
  return query ? `/news?${query}` : '/news';
};
