import 'server-only';
import { z } from 'zod';
import { loadChatModel, type ModelRef } from '@/modules/core/llm';

const schema = z.object({
  definition: z
    .string()
    .describe(
      'Определение термина в 1–2 предложениях по-русски. Не повторяй термин.',
    ),
});

const systemPrompt = `Ты — словарь терминов для фронтенд-разработчика.
На вход приходит слово или словосочетание. Верни его определение.

Правила:
- 1–2 простых предложения: что это такое и зачем это нужно.
- Не повторяй термин отдельным словом и не начинай с «X — это…».
- Если слово в косвенном падеже или другой форме — определи его начальную форму (например, «России» → «Государство в Восточной Европе…»).
- Если это обычное общеупотребительное слово — всё равно дай короткое толкование, как в словаре.
- Без markdown, без списков, без ссылок, без вступлений.
- Отвечай по-русски, названия технологий оставляй как есть.`;

const clean = (value: string) => value.replace(/\s+/g, ' ').trim();

const isJunk = (term: string, definition: string) => {
  const d = clean(definition);
  const t = term.trim().toLowerCase();
  if (d.length < 12) return true;
  if (d.toLowerCase() === t) return true;
  return d.toLowerCase().startsWith(`${t} — ${t}`);
};

export const defineTerm = async (
  term: string,
  model: ModelRef,
): Promise<string | null> => {
  const llm = await loadChatModel(model);

  const ask = async (extra?: string) => {
    const answer = await llm.generateObject<typeof schema>({
      schema,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Термин: ${term}${extra ? `\n${extra}` : ''}`,
        },
      ],
      options: { temperature: 0 },
    });

    return clean(answer.definition);
  };

  const first = await ask();
  if (!isJunk(term, first)) return first;

  const second = await ask(
    'Прошлое определение не подошло: оно пустое или просто повторяет термин. Дай настоящее определение 1–2 предложениями, не повторяя термин.',
  );
  if (!isJunk(term, second)) return second;

  return null;
};
