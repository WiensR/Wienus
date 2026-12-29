export const currencies = ['RUB', 'USD', 'EUR', 'KZT', 'BYN'] as const;
export type Currency = (typeof currencies)[number];

export const fits = ['yes', 'partial', 'no'] as const;

export type Requirement = {
  name: string;
  important: boolean;
  fit: (typeof fits)[number];
};

export type MatchDetails = {
  requirements: Requirement[];
  minuses: string[];
};

export const NO_COMPANY = 'Компания не указана';

export type TrustReason = { ok: boolean; text: string };

export type Vacancy = {
  id: string;
  title: string;
  company: string;
  salaryFrom?: number | null;
  salaryTo?: number | null;
  match: number | null; // 0–100, null: ещё не оценена
  trust: number; // 0–100, считается в calcTrust
  trustReasons: TrustReason[];
  publishedAt: string; // ISO-дата
  source: string;
  url?: string | null;
  description?: string | null;
  matchDetails?: MatchDetails | null;
  currency: Currency;
};

export type Reaction = 'none' | 'like' | 'not_fit';

export const jobStages = [
  'none',
  'applied',
  'interview',
  'offer',
  'rejected',
] as const;
export type JobStage = (typeof jobStages)[number];

export const stageLabels: Record<JobStage, string> = {
  none: 'Не в работе',
  applied: 'Откликнулся',
  interview: 'Собеседование',
  offer: 'Оффер',
  rejected: 'Отказ',
};

export type VacancyState = {
  isRead: boolean;
  reaction: Reaction;
  stage: JobStage;
  nextStepAt: string | null; // 'ГГГГ-ММ-ДД'
};

export type VacancyEvent = {
  id: string;
  stage: JobStage;
  createdAt: string;
};

export type JobFilter = 'all' | 'unread' | 'active' | 'like' | 'not_fit';

export type ImportResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

export const workFormats = ['remote', 'hybrid', 'office'] as const;
export type WorkFormat = (typeof workFormats)[number];

export type Profile = {
  resume: string;
  skills: string[];
  salaryFrom: number | null;
  formats: WorkFormat[];
  notes: string;
};

export type SkillsResult =
  | { ok: true; skills: string[] }
  | { ok: false; error: string };

export type { SaveResult } from '@/modules/core/types';

export const sourceKinds = ['telegram', 'rss', 'email', 'manual'] as const;
export type SourceKind = (typeof sourceKinds)[number];

export type CollectResult =
  | { ok: true; added: number }
  | { ok: false; error: string };

export type JobSource = {
  id: string;
  kind: SourceKind;
  title: string;
  url: string;
  checkedAt: string | null;
  isDue: boolean; // пора проверить вручную
};

export type JobDigestItem = {
  vacancyId: string;
  title: string;
  company: string;
  match: number;
  url: string | null;
};

export type JobDigest = {
  id: string;
  createdAt: string;
  items: JobDigestItem[];
};

export type CompanySource = {
  title: string;
  url: string;
  content: string;
};

export type CompanyInfo = {
  name: string;
  summary: string;
  sources: CompanySource[];
  fetchedAt: string;
};

export type CompanyLead = {
  title: string;
  url: string;
  snippet: string;
  source: string;
};

export type ChannelLead = {
  username: string;
  url: string;
  title: string;
  snippet: string;
  already: boolean;
};
