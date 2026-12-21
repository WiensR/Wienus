export type Vacancy = {
  id: string;
  title: string;
  company: string;
  salaryFrom?: number;
  salaryTo?: number;
  match: number; // 0–100
  trust: number; // 0–100
  publishedAt: string; // ISO-дата
  source: string;
};
