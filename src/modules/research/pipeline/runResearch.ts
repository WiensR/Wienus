import 'server-only';
import { eq } from 'drizzle-orm';
import { workspaceDb } from '@/modules/core/db';
import { loadChatModel, loadEmbeddingModel } from '@/modules/core/llm';
import { getModelSettings } from '@/modules/core/modelSettings';
import Researcher from '@/lib/agents/search/researcher';
import SessionManager from '@/lib/session';
import { getWriterPrompt } from '@/lib/prompts/search/writer';
import {
  researchReports,
  type ResearchMode,
  type ResearchSource,
} from '../db/schema';

const REPORT_INSTRUCTIONS = `Формат ответа — исследовательский отчёт:
- Первая строка — заголовок «# …», затем краткое резюме в 3–5 предложений.
- Дальше разделы с подзаголовками «## …», в каждом 2–4 абзаца по существу.
- Каждый факт сопровождай ссылкой на источник в виде [1], [2] — номера соответствуют разделам списка ниже.
- В конце — раздел «## Источники» с нумерованным списком: [номер] Название — URL.
- Никаких вступлений вида «вот ваш отчёт» и вопросов в конце — сразу отчёт.`;

export const runResearch = async (
  id: string,
  question: string,
  mode: ResearchMode,
): Promise<void> => {
  try {
    const { chatModel, embeddingModel } = getModelSettings();
    if (!chatModel || !embeddingModel) {
      throw new Error('Выбери модели чата и эмбеддингов в /settings');
    }

    const llm = await loadChatModel(chatModel);
    const embedding = await loadEmbeddingModel(embeddingModel);

    const session = SessionManager.createSession();
    const researcher = new Researcher();

    const result = await researcher.research(session, {
      chatHistory: [],
      followUp: question,
      classification: {
        classification: {
          skipSearch: false,
          personalSearch: false,
          academicSearch: false,
          discussionSearch: false,
          showWeatherWidget: false,
          showStockWidget: false,
          showCalculationWidget: false,
        },
        standaloneFollowUp: question,
      },
      config: {
        sources: ['web'],
        fileIds: [],
        llm,
        embedding,
        mode: mode,
        systemInstructions: REPORT_INSTRUCTIONS,
      },
    });

    const context = result.searchFindings
      .map(
        (f, index) =>
          `<result index="${index + 1}" title="${f.metadata.title}">${f.content}</result>`,
      )
      .join('\n');

    const prompt = getWriterPrompt(
      context || '<результатов поиска нет>',
      REPORT_INSTRUCTIONS,
      mode,
    );

    let report = '';
    const stream = llm.streamText({
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: question },
      ],
    });

    for await (const chunk of stream) {
      report += chunk.contentChunk;
    }

    const sources: ResearchSource[] = [];
    const seen = new Set<string>();

    for (const finding of result.searchFindings) {
      const url = finding.metadata.url;
      if (!url || seen.has(url)) continue;
      seen.add(url);
      sources.push({ title: finding.metadata.title ?? url, url });
    }

    workspaceDb
      .update(researchReports)
      .set({ status: 'done', report, sources })
      .where(eq(researchReports.id, id))
      .run();
  } catch (err) {
    console.error('Research failed:', err);

    workspaceDb
      .update(researchReports)
      .set({
        status: 'error',
        error: err instanceof Error ? err.message : 'Неизвестная ошибка',
      })
      .where(eq(researchReports.id, id))
      .run();
  }
};
