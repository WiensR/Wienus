import { searchSearxng } from '@/lib/searxng';

type SourceGroup = {
  query: string[];
  links: string[];
  language: string;
};

const websitesForTopic: Record<string, { ru: SourceGroup; us: SourceGroup }> = {
  tech: {
    ru: {
      query: ['новости технологий', 'искусственный интеллект'],
      links: ['habr.com', '3dnews.ru', 'ixbt.com'],
      language: 'ru',
    },
    us: {
      query: ['technology news', 'AI'],
      links: ['techcrunch.com', 'wired.com', 'theverge.com'],
      language: 'en',
    },
  },
  finance: {
    ru: {
      query: ['новости экономики', 'рынок акций'],
      links: ['rbc.ru', 'banki.ru', 'kommersant.ru'],
      language: 'ru',
    },
    us: {
      query: ['finance news', 'stock market'],
      links: ['bloomberg.com', 'cnbc.com', 'marketwatch.com'],
      language: 'en',
    },
  },
  art: {
    ru: {
      query: ['новости культуры', 'выставки'],
      links: ['colta.ru', 'artguide.com', 'theartnewspaper.ru'],
      language: 'ru',
    },
    us: {
      query: ['art news', 'culture'],
      links: ['artnews.com', 'hyperallergic.com', 'theartnewspaper.com'],
      language: 'en',
    },
  },
  sports: {
    ru: {
      query: ['новости спорта', 'футбол', 'хоккей'],
      links: ['sports.ru', 'championat.com', 'matchtv.ru'],
      language: 'ru',
    },
    us: {
      query: ['sports news', 'football', 'tennis'],
      links: ['espn.com', 'bbc.com/sport', 'skysports.com'],
      language: 'en',
    },
  },
  entertainment: {
    ru: {
      query: ['новости кино', 'сериалы'],
      links: ['kino-teatr.ru', 'afisha.ru', 'kinopoisk.ru'],
      language: 'ru',
    },
    us: {
      query: ['entertainment news', 'movies', 'TV shows'],
      links: ['hollywoodreporter.com', 'variety.com', 'deadline.com'],
      language: 'en',
    },
  },
};

type Topic = keyof typeof websitesForTopic;

const buildSearches = (topic: Topic) =>
  (['ru', 'us'] as const).flatMap((group) => {
    const { links, query, language } = websitesForTopic[topic][group];
    return links.flatMap((link) =>
      query.map((q) => ({ search: `site:${link} ${q}`, language })),
    );
  });

export const GET = async (req: Request) => {
  try {
    const params = new URL(req.url).searchParams;

    const mode: 'normal' | 'preview' =
      (params.get('mode') as 'normal' | 'preview') || 'normal';
    const topic: Topic = (params.get('topic') as Topic) || 'tech';

    const searches = buildSearches(topic);

    let data = [];

    if (mode === 'normal') {
      const seenUrls = new Set();

      data = (
        await Promise.all(
          searches.map(
            async ({ search, language }) =>
              (
                await searchSearxng(search, {
                  engines: ['bing news'],
                  pageno: 1,
                  language,
                })
              ).results,
          ),
        )
      )
        .flat()
        .filter((item) => {
          const url = item.url?.toLowerCase().trim();
          if (seenUrls.has(url)) return false;
          seenUrls.add(url);
          return true;
        })
        .sort(() => Math.random() - 0.5);
    } else {
      const pick = searches[Math.floor(Math.random() * searches.length)];
      data = (
        await searchSearxng(pick.search, {
          engines: ['bing news'],
          pageno: 1,
          language: pick.language,
        })
      ).results;
    }

    return Response.json({ blogs: data }, { status: 200 });
  } catch (err) {
    console.error(`An error occurred in discover route: ${err}`);
    return Response.json({ message: 'An error has occurred' }, { status: 500 });
  }
};
