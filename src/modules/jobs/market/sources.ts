import 'server-only';

export type MarketSource = {
  id: string;
  title: string;
  fetchCount: (keyword: string) => Promise<number | null>;
};

const getJson = async (url: string) => {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const toCount = (value: unknown) => {
  const total = Number(value);
  return Number.isFinite(total) ? total : null;
};

const trudvsem: MarketSource = {
  id: 'trudvsem',
  title: 'Работа России',
  fetchCount: async (keyword) => {
    const data = await getJson(
      `https://opendata.trudvsem.ru/api/v1/vacancies?text=${encodeURIComponent(keyword)}&limit=1`,
    );
    return toCount(data?.meta?.total);
  },
};

const remotive: MarketSource = {
  id: 'remotive',
  title: 'Remotive (мир, удалённая IT-работа)',
  fetchCount: async (keyword) => {
    const data = await getJson(
      `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(keyword)}&limit=1`,
    );
    return toCount(data?.['job-count']);
  },
};

export const marketSources: MarketSource[] = [trudvsem, remotive];
