import 'server-only';
import ModelRegistry from '@/lib/models/registry';

export type ModelRef = {
  providerId: string;
  key: string;
};

export const loadChatModel = (model: ModelRef) =>
  new ModelRegistry().loadChatModel(model.providerId, model.key);
