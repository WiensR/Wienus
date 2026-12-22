export const currencies = ['RUB', 'USD', 'EUR', 'KZT', 'BYN'] as const;
export type Currency = (typeof currencies)[number];

export type Vacancy = {
  id: string;
  title: string;
  company: string;
  salaryFrom?: number | null;
  salaryTo?: number | null;
  match: number | null; // 0–100, null: ещё не оценена
  trust: number | null; // 0–100
  publishedAt: string; // ISO-дата
  source: string;
  url?: string | null;
  description?: string | null;
  currency: Currency;
};

export type Reaction = 'none' | 'like' | 'not_fit';

export type VacancyState = {
  isRead: boolean;
  reaction: Reaction;
};

export type JobFilter = 'all' | 'unread' | 'like' | 'not_fit';

export type ImportResult =
  | { ok: true; id: string }
  | { ok: false; error: string };
