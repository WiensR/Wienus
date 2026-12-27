export interface Discover {
  title: string;
  content: string;
  url: string;
  thumbnail: string;
}

export const discoverHost = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export const discoverThumb = (thumbnail: string) => {
  try {
    const u = new URL(thumbnail);
    return u.origin + u.pathname + `?id=${u.searchParams.get('id')}`;
  } catch {
    return thumbnail;
  }
};

export const discoverHref = (url: string) => `/?q=Summary: ${url}`;
