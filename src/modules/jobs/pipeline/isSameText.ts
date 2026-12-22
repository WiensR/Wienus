const SAME_SHARE = 0.8;

const toWords = (text: string) =>
  new Set(text.toLowerCase().match(/[\p{L}\d]{2,}/gu) ?? []);

export const isSameText = (a: string, b: string) => {
  const first = toWords(a);
  const second = toWords(b);
  const common = [...first].filter((word) => second.has(word)).length;
  const total = first.size + second.size - common;

  return total > 0 && common / total >= SAME_SHARE;
};
