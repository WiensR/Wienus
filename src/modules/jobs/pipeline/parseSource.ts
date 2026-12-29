import { getChannelName, isTelegram, toUrl } from '@/modules/core/links';
import type { SourceKind } from '../types';

type ParsedSource = { kind: SourceKind; url: string; title: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const parseSource = (raw: string): ParsedSource | null => {
  const trimmed = raw.trim();
  if (EMAIL.test(trimmed)) {
    return { kind: 'email', url: trimmed.toLowerCase(), title: 'Почта hh.ru' };
  }

  const url = toUrl(raw);
  if (!url) return null;

  if (isTelegram(url)) {
    const name = getChannelName(url);

    if (name) {
      return {
        kind: 'telegram',
        url: `https://t.me/${name.toLowerCase()}`,
        title: `@${name}`,
      };
    }

    if (raw.trim().startsWith('@')) return null;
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
