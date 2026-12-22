import type { MatchDetails, Profile, Requirement, Vacancy } from '../types';
import type { Assessment } from './assessVacancy';

const FIT_SCORE: Record<Requirement['fit'], number> = {
  yes: 1,
  partial: 0.5,
  no: 0,
};

const weight = (r: Requirement) => (r.important ? 2 : 1);

export const calcMatch = (
  { requirements, formats, conflicts }: Assessment,
  vacancy: Pick<Vacancy, 'salaryTo' | 'currency'>,
  profile: Profile,
): { match: number; matchDetails: MatchDetails } => {
  const total = requirements.reduce((sum, r) => sum + weight(r), 0);
  const got = requirements.reduce(
    (sum, r) => sum + weight(r) * FIT_SCORE[r.fit],
    0,
  );

  let score = total === 0 ? 0 : (got / total) * 100;
  const minuses: string[] = [];

  const addMinus = (points: number, text: string) => {
    score -= points;
    minuses.push(`${text} (−${points})`);
  };

  if (
    profile.salaryFrom &&
    vacancy.salaryTo &&
    vacancy.currency === 'RUB' &&
    vacancy.salaryTo < profile.salaryFrom
  ) {
    addMinus(15, 'Зарплата ниже желаемой');
  }

  if (
    formats.length > 0 &&
    profile.formats.length > 0 &&
    !formats.some((f) => profile.formats.includes(f))
  ) {
    addMinus(20, 'Не подходит формат работы');
  }

  conflicts.slice(0, 3).forEach((text) => addMinus(10, text));

  return {
    match: Math.max(0, Math.round(score)),
    matchDetails: { requirements, minuses },
  };
};
