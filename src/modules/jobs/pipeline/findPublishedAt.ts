const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const PATTERN = new RegExp(
  `опубликован\\S*\\s+(\\d{1,2})\\s+(${MONTHS.join('|')})\\s+(\\d{4})`,
  'i',
);

export const findPublishedAt = (text: string) => {
  const found = text.match(PATTERN);
  if (!found) return null;

  const [, day, monthName, year] = found;
  const month = MONTHS.indexOf(monthName.toLowerCase()) + 1;

  return `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
};
