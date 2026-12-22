import type { ModelRef } from './llm';

export const getChatModel = (): ModelRef => ({
  providerId: localStorage.getItem('chatModelProviderId') ?? '',
  key: localStorage.getItem('chatModelKey') ?? '',
});
