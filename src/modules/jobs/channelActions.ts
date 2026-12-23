'use server';

import { z } from 'zod';
import { findChannels } from './sources/findChannels';
import type { ChannelLead } from './types';

const schema = z.object({
  query: z.string().trim().min(2, 'Напиши слово для поиска'),
});

export type ChannelsResult =
  | { ok: true; channels: ChannelLead[] }
  | { ok: false; error: string };

export const searchChannels = async (
  input: z.infer<typeof schema>,
): Promise<ChannelsResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  try {
    const channels = await findChannels(parsed.data.query);
    return { ok: true, channels };
  } catch (err) {
    console.error('Channel search failed:', err);
    return { ok: false, error: 'Поиск не ответил, попробуй позже' };
  }
};
