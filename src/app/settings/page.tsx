import Link from 'next/link';
import ModelRegistry from '@/lib/models/registry';
import ModelSettingsForm from '@/modules/core/ui/ModelSettingsForm';
import { getModelSettings } from '@/modules/core/modelSettings';

const Page = async () => {
  const providers = await new ModelRegistry().getActiveProviders();
  const { chatModel, embeddingModel } = getModelSettings();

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
    </div>
  );
};

export default Page;
