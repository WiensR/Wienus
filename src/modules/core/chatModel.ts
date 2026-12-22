import type { ModelRef } from './llm';

export const getChatModel = (): ModelRef => ({
  providerId: localStorage.getItem('chatModelProviderId') ?? '',
  key: localStorage.getItem('chatModelKey') ?? '',
});

export const getEmbeddingModel = (): ModelRef => ({
  providerId: localStorage.getItem('embeddingModelProviderId') ?? '',
  key: localStorage.getItem('embeddingModelKey') ?? '',
});
