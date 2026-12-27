import SettingsTabs from '@/components/Settings/SettingsTabs';
import ModelRegistry from '@/lib/models/registry';
import ModelSettingsForm from '@/modules/core/ui/ModelSettingsForm';
import { getModelSettings } from '@/modules/core/modelSettings';
import TelegramForm from '@/modules/core/ui/TelegramForm';
import { getNotifySettings } from '@/modules/core/notify/settings';

const Page = async () => {
  const providers = await new ModelRegistry().getActiveProviders();
  const { chatModel, embeddingModel } = getModelSettings();
  const { telegramToken, telegramChatId } = getNotifySettings();

  const modelsPane = (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold text-black dark:text-white">
          Модели кабинета
        </h2>
        <p className="text-sm text-black/50 dark:text-white/50">
          Эти модели используют шедулеры и кнопки «Собрать дайджест», «Оценить
          все» и другие. Модель чата Vane настраивается отдельно.
        </p>
      </header>

      {providers.length === 0 ? (
        <div className="rounded-xl border border-light-200 bg-light-secondary p-4 text-sm text-black/60 dark:border-dark-200 dark:bg-dark-secondary dark:text-white/60">
          Провайдеры не подключены. Добавьте их в разделе «Провайдеры и модели»
          слева.
        </div>
      ) : (
        <div className="rounded-xl border border-light-200 bg-light-secondary p-5 dark:border-dark-200 dark:bg-dark-secondary">
          <ModelSettingsForm
            providers={providers}
            initialChatModel={chatModel}
            initialEmbeddingModel={embeddingModel}
          />
        </div>
      )}
    </div>
  );

  const telegramPane = (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold text-black dark:text-white">
          Уведомления в Telegram
        </h2>
        <p className="text-sm text-black/50 dark:text-white/50">
          Бот пришлёт новые вакансии с оценкой от 70 и напомнит, если пора
          связаться. Создайте бота у @BotFather, вставьте токен, напишите боту
          /start и нажмите «Узнать chat id».
        </p>
      </header>

      <div className="rounded-xl border border-light-200 bg-light-secondary p-5 dark:border-dark-200 dark:bg-dark-secondary">
        <TelegramForm
          initialToken={telegramToken ?? ''}
          initialChatId={telegramChatId ?? ''}
        />
      </div>
    </div>
  );

  const backupPane = (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold text-black dark:text-white">
          Резервная копия
        </h2>
        <p className="text-sm text-black/50 dark:text-white/50">
          JSON со всеми данными кабинета: источники, вакансии, воронка, новости,
          дайджесты, компании, рынок. Векторы эмбеддингов не выгружаются — они
          пересчитаются сами при следующем ранжировании.
        </p>
      </header>

      <a
        href="/api/export"
        className="inline-flex h-9 w-fit items-center rounded-lg border border-light-200 px-4 text-[13px] font-medium text-black/80 transition-colors duration-100 hover:bg-light-raised dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-raised"
      >
        Скачать JSON
      </a>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1060px] pt-6 pb-24 lg:pb-10">
      <SettingsTabs
        panes={[
          { id: 'models', label: 'Модели', icon: 'brain', node: modelsPane },
          {
            id: 'telegram',
            label: 'Уведомления',
            icon: 'telegram',
            node: telegramPane,
          },
          {
            id: 'backup',
            label: 'Резервная копия',
            icon: 'backup',
            node: backupPane,
          },
        ]}
        vaneSections={[
          { id: 'models', label: 'Провайдеры и модели', icon: 'providers' },
          { id: 'search', label: 'Поиск', icon: 'search' },
          {
            id: 'personalization',
            label: 'Персонализация',
            icon: 'personalization',
          },
          { id: 'preferences', label: 'Оформление', icon: 'appearance' },
        ]}
      />
    </div>
  );
};

export default Page;
