import 'server-only';

export const toBlob = (vector: number[]) =>
  Buffer.from(new Float32Array(vector).buffer);

export const fromBlob = (blob: Uint8Array) =>
  Array.from(
    new Float32Array(
      blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength),
    ),
  );

export const itemText = (title: string, text: string) =>
  `${title}. ${text.slice(0, 300)}`;
