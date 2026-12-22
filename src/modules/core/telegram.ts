import 'server-only';
import { fetchHtml } from './fetchPage';

const MESSAGE = '.tgme_widget_message[data-post]';
const TEXT = '.tgme_widget_message_text:not(.js-message_reply_text)';

export type ChannelPost = {
  id: number;
  url: string;
  text: string;
  publishedAt: string;
  imageUrl: string | null;
};

export const fetchChannelPosts = async (
  channelUrl: string,
): Promise<ChannelPost[]> => {
  const { origin, pathname } = new URL(channelUrl);
  const page = await fetchHtml(`${origin}/s${pathname}`);

  return [...page.querySelectorAll(MESSAGE)].flatMap((el) => {
    const post = el.getAttribute('data-post') ?? '';
    const id = Number(post.split('/')[1]);
    const body = el.querySelector(TEXT);
    const time = el.querySelector('time[datetime]');
    if (!id || !body) return [];

    const style = el
      .querySelector('.tgme_widget_message_photo_wrap')
      ?.getAttribute('style');
    const imageUrl = style?.match(/url\(\s*['"]?([^'")]+)/)?.[1] ?? null;

    body.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));

    return {
      id,
      url: `${origin}/${post}`,
      text: body.textContent?.trim() ?? '',
      publishedAt: time?.getAttribute('datetime') ?? new Date().toISOString(),
      imageUrl,
    };
  });
};
