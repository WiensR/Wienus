import 'server-only';
import { z } from 'zod';
import ModelRegistry from '@/lib/models/registry';

export const modelRefSchema = z.object({
  providerId: z.string().min(1, 'Выбери модель в чате Vane'),
  key: z.string().min(1, 'Выбери модель в чате Vane'),
});

export type ModelRef = z.infer<typeof modelRefSchema>;

export const loadChatModel = (model: ModelRef) =>
  new ModelRegistry().loadChatModel(model.providerId, model.key);

export const loadEmbeddingModel = (model: ModelRef) =>
  new ModelRegistry().loadEmbeddingModel(model.providerId, model.key);
