import z from 'zod';
import { ResearchAction } from '@/lib/agents/search/types';
import { ResearchBlock } from '@/lib/types';
import { executeSearch } from '@/lib/agents/search/researcher/actions/search/baseSearch';

const DOCS_DOMAINS = [
  'vuejs.org',
  'pinia.vuejs.org',
  'vitejs.dev',
  'router.vuejs.org',
  'typescriptlang.org',
  'developer.mozilla.org',
  'nuxt.com',
  'web.dev',
];

const DOCS_ENGINES = ['google', 'bing', 'duckduckgo'];
const MAX_QUERIES = 6;

const schema = z.object({
  queries: z
    .array(z.string())
    .describe('Вопросы про API фреймворков и языков, до 3'),
});

const description = `
Use this tool for questions about framework and language APIs: Vue, Pinia, Vue Router, Vite, Nuxt,
TypeScript, JavaScript/Web APIs (MDN), web platform features.
It searches only official documentation sites: ${DOCS_DOMAINS.join(', ')}.
Provide up to 3 short, specific queries. Do not include site: yourself, the tool adds it.
`;

const docsSearchAction: ResearchAction<typeof schema> = {
  name: 'docs_search',
  schema,
  getToolDescription: () =>
    'Search official documentation sites (Vue, Pinia, Vite, Nuxt, TypeScript, MDN, web.dev) for API questions. Up to 3 queries.',
  getDescription: () => description,
  enabled: (config) =>
    config.sources.includes('web') &&
    config.classification.classification.skipSearch === false,
  execute: async (input, additionalConfig) => {
    const queries = (
      Array.isArray(input.queries) ? input.queries : [input.queries]
    ).slice(0, 3);

    const researchBlock = additionalConfig.session.getBlock(
      additionalConfig.researchBlockId,
    ) as ResearchBlock | undefined;

    if (!researchBlock) throw new Error('Failed to retrieve research block');
    const perQuery = Math.max(1, Math.floor(MAX_QUERIES / queries.length));

    const docsQueries = queries.flatMap((q) =>
      DOCS_DOMAINS.slice(0, perQuery).map((domain) => `site:${domain} ${q}`),
    );

    const results = await executeSearch({
      llm: additionalConfig.llm,
      embedding: additionalConfig.embedding,
      mode: additionalConfig.mode,
      queries: docsQueries,
      researchBlock,
      session: additionalConfig.session,
      searchConfig: { engines: DOCS_ENGINES },
    });

    return { type: 'search_results', results };
  },
};

export default docsSearchAction;
