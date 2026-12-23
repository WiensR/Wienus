import { workspaceDb } from '@/modules/core/db';
import { notifySettings, wsSettings } from '@/modules/core/db/schema';
import {
  newsDigests,
  newsFeeds,
  newsItems,
  newsSettings,
} from '@/modules/news/db/schema';
import {
  companies,
  jobDigests,
  jobProfile,
  jobSeen,
  jobSettings,
  jobSources,
  marketSnapshots,
  marketWatch,
  vacancies,
  vacancyEvents,
  vacancyState,
} from '@/modules/jobs/db/schema';
import { researchReports } from '@/modules/research/db/schema';

export const dynamic = 'force-dynamic';

const EXPORT_VERSION = 1;

export const GET = async () => {
  const data = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    core: {
      settings: workspaceDb.select().from(wsSettings).all(),
      notify: workspaceDb.select().from(notifySettings).all(),
    },
    research: {
      reports: workspaceDb.select().from(researchReports).all(),
    },
    news: {
      feeds: workspaceDb.select().from(newsFeeds).all(),
      items: workspaceDb
        .select({
          id: newsItems.id,
          feedId: newsItems.feedId,
          title: newsItems.title,
          url: newsItems.url,
          text: newsItems.text,
          imageUrl: newsItems.imageUrl,
          rank: newsItems.rank,
          publishedAt: newsItems.publishedAt,
          readAt: newsItems.readAt,
          reaction: newsItems.reaction,
          savedAt: newsItems.savedAt,
        })
        .from(newsItems)
        .all(),
      digests: workspaceDb.select().from(newsDigests).all(),
      settings: workspaceDb.select().from(newsSettings).all(),
    },
    jobs: {
      vacancies: workspaceDb
        .select({
          id: vacancies.id,
          title: vacancies.title,
          company: vacancies.company,
          url: vacancies.url,
          description: vacancies.description,
          salaryFrom: vacancies.salaryFrom,
          salaryTo: vacancies.salaryTo,
          currency: vacancies.currency,
          match: vacancies.match,
          matchDetails: vacancies.matchDetails,
          trust: vacancies.trust,
          source: vacancies.source,
          publishedAt: vacancies.publishedAt,
          createdAt: vacancies.createdAt,
        })
        .from(vacancies)
        .all(),
      states: workspaceDb.select().from(vacancyState).all(),
      events: workspaceDb.select().from(vacancyEvents).all(),
      profile: workspaceDb.select().from(jobProfile).all(),
      sources: workspaceDb.select().from(jobSources).all(),
      settings: workspaceDb.select().from(jobSettings).all(),
      seen: workspaceDb.select().from(jobSeen).all(),
      digests: workspaceDb.select().from(jobDigests).all(),
      companies: workspaceDb.select().from(companies).all(),
      marketWatch: workspaceDb.select().from(marketWatch).all(),
      marketSnapshots: workspaceDb.select().from(marketSnapshots).all(),
    },
  };

  const day = new Date().toISOString().slice(0, 10);

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="wienus-export-${day}.json"`,
    },
  });
};
