import { NO_COMPANY, type TrustReason, type Vacancy } from '../types';

type TrustInput = Pick<
  Vacancy,
  'company' | 'salaryFrom' | 'salaryTo' | 'url' | 'source' | 'description'
>;

const KNOWN_SITES = /(^|\.)(hh\.ru|career\.habr\.com|trudvsem\.ru)$/;

const CHECKS: {
  points: number;
  test: (v: TrustInput) => boolean;
  yes: string;
  no: string;
}[] = [
  {
    points: 30,
    test: (v) => v.company !== NO_COMPANY,
    yes: 'Указана компания',
    no: 'Компания не указана',
  },
  {
    points: 20,
    test: (v) => Boolean(v.salaryFrom || v.salaryTo),
    yes: 'Указана зарплата',
    no: 'Зарплата не указана',
  },
  {
    points: 20,
    test: (v) => Boolean(v.url),
    yes: 'Есть ссылка на оригинал',
    no: 'Нет ссылки на оригинал',
  },
  {
    points: 15,
    test: (v) => KNOWN_SITES.test(v.source),
    yes: 'Известная площадка',
    no: 'Площадка не из списка известных',
  },
  {
    points: 15,
    test: (v) => (v.description?.length ?? 0) >= 800,
    yes: 'Подробное описание',
    no: 'Короткое описание',
  },
];

const RED_FLAGS: { pattern: RegExp; text: string }[] = [
  {
    pattern: /внести (предоплат|взнос|залог)|оплатить обучение/i,
    text: 'Похоже, просят деньги',
  },
  {
    pattern: /(скан|фото) паспорта|данные (банковской )?карты/i,
    text: 'Просят паспорт или данные карты',
  },
  {
    pattern: /(лёгк|легк|быстр)\S* (заработ|деньг)/i,
    text: 'Обещают лёгкие деньги',
  },
];

const FLAG_POINTS = 40;

export const calcTrust = (
  vacancy: TrustInput,
): { trust: number; trustReasons: TrustReason[] } => {
  const checks = CHECKS.map((check) => {
    const ok = check.test(vacancy);
    return { ok, text: ok ? check.yes : check.no, points: check.points };
  });

  const flags = RED_FLAGS.filter((flag) =>
    flag.pattern.test(vacancy.description ?? ''),
  );

  const score =
    checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0) -
    flags.length * FLAG_POINTS;

  return {
    trust: Math.max(0, score),
    trustReasons: [
      ...flags.map(({ text }) => ({ ok: false, text })),
      ...checks.map(({ ok, text }) => ({ ok, text })),
    ],
  };
};
