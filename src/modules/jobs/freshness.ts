const DAY = 24 * 60 * 60 * 1000;
const STALE_DAYS = 30;

export const getFreshness = (publishedAt: string) => {
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(publishedAt)) / DAY),
  );

  if (days === 0) return { label: 'Сегодня', isStale: false };
  if (days === 1) return { label: 'Вчера', isStale: false };
  return { label: `${days} дн. назад`, isStale: days >= STALE_DAYS };
};
