const CHANNEL = /^[a-z][a-z0-9_]{3,31}$/i;
const NOT_CHANNELS = ['joinchat', 'addlist', 'share'];

export const toUrl = (raw: string) => {
  let href = raw.trim();
  if (href.startsWith('@')) href = `https://t.me/${href.slice(1)}`;
  if (!/^https?:\/\//i.test(href)) href = `https://${href}`;
  if (!URL.canParse(href)) return null;

  const url = new URL(href);
  return url.hostname.includes('.') ? url : null;
};

export const isTelegram = (url: URL) =>
  url.hostname === 't.me' || url.hostname === 'telegram.me';

export const getChannelName = (url: URL) => {
  const parts = url.pathname.split('/').filter(Boolean);
  const name = parts[0] === 's' ? parts[1] : parts[0];

  return name && CHANNEL.test(name) && !NOT_CHANNELS.includes(name)
    ? name
    : null;
};
