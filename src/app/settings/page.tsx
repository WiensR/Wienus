import Link from 'next/link';
import ModelRegistry from '@/lib/models/registry';
import ModelSettingsForm from '@/modules/core/ui/ModelSettingsForm';
import { getModelSettings } from '@/modules/core/modelSettings';
import TelegramForm from '@/modules/core/ui/TelegramForm';
import { getNotifySettings } from '@/modules/core/notify/settings';

const Page = async () => {
  const providers = await new ModelRegistry().getActiveProviders();
  const { chatModel, embeddingModel } = getModelSettings();
  const { telegramToken, telegramChatId } = getNotifySettings();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← На главную
      </Link>
      <h1 className="mt-2 mb-2 text-2xl font-medium text-black dark:text-white">
        Модели
      </h1>
      <p className="mb-6 text-sm text-black/50 dark:text-white/50">
        Модели кабинета: их используют шедулеры и кнопки «Собрать дайджест»,
        «Оценить все» и другие. Модель чата Vane настраивается отдельно в его
        настройках.
      </p>

      {providers.length === 0 ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          Провайдеры не подключены. Добавь их в настройках Vane.
        </p>
      ) : (
        <ModelSettingsForm
          providers={providers}
          initialChatModel={chatModel}
          initialEmbeddingModel={embeddingModel}
        />
      )}
      <div className="mt-10 border-t border-light-200 pt-6 dark:border-dark-200">
        <h2 className="mb-2 text-lg font-medium text-black dark:text-white">
          Уведомления в Telegram
        </h2>
        <p className="mb-3 text-sm text-black/50 dark:text-white/50">
          Бот пришлёт новые вакансии с оценкой от 70 и напомнит, если пора
          связаться. Создай бота у @BotFather, вставь токен, напиши боту /start
          и нажми «Узнать chat id».
        </p>
        <TelegramForm
          initialToken={telegramToken ?? ''}
          initialChatId={telegramChatId ?? ''}
        />
      </div>
      <div className="mt-10 border-t border-light-200 pt-6 dark:border-dark-200">
        <h2 className="mb-2 text-lg font-medium text-black dark:text-white">
          Резервная копия
        </h2>
        <p className="mb-3 text-sm text-black/50 dark:text-white/50">
          JSON со всеми данными кабинета: источники, вакансии, воронка, новости,
          дайджесты, компании, рынок. Векторы эмбеддингов не выгружаются — они
          пересчитаются сами при следующем ранжировании.
        </p>
        <a
          href="/api/export"
          className="inline-block rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
        >
          Скачать JSON
        </a>
      </div>
    </div>
  );
};

export default Page;
