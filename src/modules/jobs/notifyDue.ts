import 'server-only';
import { and, eq, gte, gt, lte, ne } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import {
  getNotifySettings,
  saveNotifySettings,
} from '@/modules/core/notify/settings';
import { sendTelegramMessage } from '@/modules/core/notify/telegram';
import { vacancies, vacancyState } from './db/schema';

const HOUR = 60 * 60 * 1000;
const MATCH_THRESHOLD = 70;

export const notifyJobs = async () => {
  const settings = getNotifySettings();
  if (!settings.telegramToken || !settings.telegramChatId) return;

  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);

  try {
    if (
      !settings.lastDueNotifyAt ||
      now - Date.parse(settings.lastDueNotifyAt) >= 20 * HOUR
    ) {
      const due = workspaceDb
        .select({
          title: vacancies.title,
          company: vacancies.company,
          nextStepAt: vacancyState.nextStepAt,
          url: vacancies.url,
        })
        .from(vacancyState)
        .innerJoin(vacancies, eq(vacancies.id, vacancyState.vacancyId))
        .where(
          and(
            ne(vacancyState.stage, 'none'),
            lte(vacancyState.nextStepAt, today),
          ),
        )
        .all();

      if (due.length > 0) {
        const lines = due
          .slice(0, 10)
          .map((r) => `• ${r.title} — ${r.company} (${r.nextStepAt})`);
        const buttons = due
          .flatMap((r) =>
            r.url ? [{ text: r.title.slice(0, 60), url: r.url }] : [],
          )
          .slice(0, 10);
        await sendTelegramMessage(
          `Пора связаться:\n${lines.join('\n')}`,
          buttons,
        );
      }

      saveNotifySettings({
        lastDueNotifyAt: new Date(now).toISOString(),
      });
    }

    if (!settings.lastJobNotifyAt) {
      saveNotifySettings({ lastJobNotifyAt: new Date(now).toISOString() });
      return;
    }

    const fresh = workspaceDb
      .select({
        title: vacancies.title,
        company: vacancies.company,
        match: vacancies.match,
        url: vacancies.url,
      })
      .from(vacancies)
      .where(
        and(
          gt(vacancies.createdAt, settings.lastJobNotifyAt),
          gte(vacancies.match, MATCH_THRESHOLD),
        ),
      )
      .all();

    if (fresh.length > 0) {
      const lines = fresh
        .slice(0, 10)
        .map((v) => `• ${v.title} — ${v.company} (${v.match}%)`);
      const buttons = fresh
        .flatMap((v) =>
          v.url ? [{ text: v.title.slice(0, 60), url: v.url }] : [],
        )
        .slice(0, 10);
      await sendTelegramMessage(
        `Новые подходящие вакансии:\n${lines.join('\n')}`,
        buttons,
      );
      saveNotifySettings({
        lastJobNotifyAt: new Date(now).toISOString(),
      });
    }
  } catch (err) {
    console.warn('Job notifications failed:', err);
  }
};
