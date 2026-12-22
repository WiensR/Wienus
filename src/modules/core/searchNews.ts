import 'server-only';
import { z } from 'zod';
import { getSearxngURL } from '@/lib/config/serverRegistry';
import { fetchText } from './fetchPage';
import type { FeedItem } from './rss';

const answerSchema = z.object({
  results: z.array(
    z.object({
      url: z.string(),
      title: z.string(),
      content: z.string().nullish(),
      publishedDate: z.string().nullish(),
      img_src: z.string().nullish(),
      thumbnail_src: z.string().nullish(),
    }),
  ),
});

export const searchNews = async (query: string): Promise<FeedItem[]> => {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    categories: 'news',
    time_range: 'month',
  });
  const text = await fetchText(`${getSearxngURL()}/search?${params}`);
  const { results } = answerSchema.parse(JSON.parse(text));

  return results.flatMap((result) => {
    const date = Date.parse(result.publishedDate ?? '');
    if (Number.isNaN(date)) return [];

    return [
      {
        url: result.url,
        title: result.title,
        description: result.content ?? '',
        publishedAt: new Date(date).toISOString(),
        imageUrl: result.img_src ?? result.thumbnail_src ?? null,
      },
    ];
  });
};
