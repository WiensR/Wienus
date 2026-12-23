import 'server-only';

export const toBlob = (vector: number[]) =>
  Buffer.from(new Float32Array(vector).buffer);

export const fromBlob = (blob: Uint8Array) =>
  Array.from(
    new Float32Array(
      blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength),
    ),
  );

export const vacancyText = (
  title: string,
  company: string,
  description: string,
) => `${title}. ${company}. ${description.slice(0, 400)}`;
