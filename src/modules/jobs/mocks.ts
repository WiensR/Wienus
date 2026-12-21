import type { Vacancy } from './types';

export const mockVacancies: Vacancy[] = [
  {
    id: '1',
    title: 'Senior Frontend Developer (Vue 3)',
    company: 'Финтех А',
    salaryFrom: 350000,
    salaryTo: 450000,
    match: 86,
    trust: 80,
    publishedAt: '2026-12-19',
    source: 'hh.ru',
  },
  {
    id: '2',
    title: 'Senior React Developer',
    company: 'Продукт Б',
    salaryFrom: 300000,
    match: 58,
    trust: 70,
    publishedAt: '2026-12-15',
    source: 'Хабр Карьера',
  },
  {
    id: '3',
    title: 'Lead Frontend',
    company: 'Агентство В',
    match: 31,
    trust: 35,
    publishedAt: '2026-11-28',
    source: 'Telegram',
  },
];
