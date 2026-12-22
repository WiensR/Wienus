import type { SourceKind } from '../types';

type ParsedSource = { kind: SourceKind; url: string; title: string };

const CHANNEL = /^[a-z][a-z0-9_]{3,31}$/i;
const NOT_CHANNELS = ['joinchat', 'addlist', 'share'];

const telegramSource = (name: string): ParsedSource => ({
  kind: 'telegram',
  url: `https://t.me/${name.toLowerCase()}`,
  title: `@${name}`,
});

export const parseSource = (raw: string): ParsedSource | null => {
  const value = raw.trim();

  if (value.startsWith('@')) {
    const name = value.slice(1);
    return CHANNEL.test(name) ? telegramSource(name) : null;
  }

  const href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  if (!URL.canParse(href)) return null;

  const url = new URL(href);
  if (!url.hostname.includes('.')) return null;

  if (url.hostname === 't.me' || url.hostname === 'telegram.me') {
    const parts = url.pathname.split('/').filter(Boolean);
    const name = parts[0] === 's' ? parts[1] : parts[0];

    if (name && CHANNEL.test(name) && !NOT_CHANNELS.includes(name)) {
      return telegramSource(name);
    }

    return { kind: 'manual', url: url.href, title: 'Закрытый канал' };
  }

  if (url.hostname === 'career.habr.com' && url.pathname === '/vacancies') {
    url.pathname = '/vacancies/rss';
  }

  if (/(rss|feed|\.xml)\/?$/i.test(url.pathname)) {
    return { kind: 'rss', url: url.href, title: url.hostname };
  }

  return { kind: 'manual', url: url.href, title: url.hostname };
};
