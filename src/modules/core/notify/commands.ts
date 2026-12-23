import 'server-only';
import { and, count, desc, eq, isNull, lte, ne } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { newsDigests, newsItems } from '@/modules/news/db/schema';
import { vacancies, vacancyState } from '@/modules/jobs/db/schema';
import { getNotifySettings, saveNotifySettings } from './settings';
import { getUpdates, sendTelegramMessage } from './telegram';

const today = () => new Date().toISOString().slice(0, 10);

const countOf = (rows: { total: number }[]) => rows[0]?.total ?? 0;

const buildToday = () => {
  const rows = workspaceDb
    .select({
      title: vacancies.title,
      company: vacancies.company,
      nextStepAt: vacancyState.nextStepAt,
    })
    .from(vacancyState)
    .innerJoin(vacancies, eq(vacancies.id, vacancyState.vacancyId))
    .where(
      and(
        ne(vacancyState.stage, 'none'),
        lte(vacancyState.nextStepAt, today()),
      ),
    )
    .all();

  if (rows.length === 0) return 'На сегодня ничего не назначено.';

  return `Пора связаться:\n${rows
    .slice(0, 10)
    .map((r) => `• ${r.title} — ${r.company} (${r.nextStepAt})`)
    .join('\n')}`;
};

const buildStats = () => {
  const total = countOf(
    workspaceDb.select({ total: count() }).from(vacancies).all(),
  );
  const active = countOf(
    workspaceDb
      .select({ total: count() })
      .from(vacancyState)
      .where(ne(vacancyState.stage, 'none'))
      .all(),
  );
  const due = countOf(
    workspaceDb
      .select({ total: count() })
      .from(vacancyState)
      .where(
        and(
          ne(vacancyState.stage, 'none'),
          lte(vacancyState.nextStepAt, today()),
        ),
      )
      .all(),
  );
  const unread = countOf(
    workspaceDb
      .select({ total: count() })
      .from(newsItems)
      .where(isNull(newsItems.readAt))
      .all(),
  );

  return [
    `Вакансий: ${total}`,
    `В работе: ${active}`,
    `Пора связаться: ${due}`,
    `Непрочитанных новостей: ${unread}`,
  ].join('\n');
};

const buildDigest = () => {
  const last = workspaceDb
    .select({ items: newsDigests.items, createdAt: newsDigests.createdAt })
    .from(newsDigests)
    .orderBy(desc(newsDigests.createdAt))
    .limit(1)
    .get();

  if (!last) return 'Дайджест ещё не собирался.';

  const lines = last.items
    .slice(0, 8)
    .map((item) => `• ${item.title} — ${item.note}`)
    .join('\n');

  return `Дайджест от ${last.createdAt.slice(0, 10)}:\n${lines}`;
};

const help = [
  'Команды:',
  '/today — что пора сделать по вакансиям',
  '/stats — сводка кабинета',
  '/digest — последний дайджест новостей',
].join('\n');

const answerCommand = (text: string) => {
  const command = text.trim().split(/\s+/)[0]?.toLowerCase().split('@')[0];

  if (command === '/today') return buildToday();
  if (command === '/stats') return buildStats();
  if (command === '/digest') return buildDigest();
  return help;
};

export const pollCommands = async () => {
  const settings = getNotifySettings();
  if (!settings.telegramToken || !settings.telegramChatId) return;

  try {
    const updates = await getUpdates(
      settings.telegramToken,
      settings.lastUpdateId === null ? undefined : settings.lastUpdateId + 1,
    );

    if (updates.length === 0) return;

    let lastId = settings.lastUpdateId ?? 0;

    for (const update of updates) {
      lastId = Math.max(lastId, update.updateId);

      if (update.chatId !== settings.telegramChatId) continue;
      if (!update.text) continue;

      await sendTelegramMessage(answerCommand(update.text));
    }

    saveNotifySettings({ lastUpdateId: lastId });
  } catch (err) {
    console.warn('Telegram commands failed:', err);
  }
};
