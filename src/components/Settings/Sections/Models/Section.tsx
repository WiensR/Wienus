import React, { useState } from 'react';
import AddProvider from './AddProviderDialog';
import {
  ConfigModelProvider,
  ModelProviderUISection,
  UIConfigField,
} from '@/lib/config/types';
import ModelProvider from './ModelProvider';
import ModelSelect from './ModelSelect';
import { Plug2 } from 'lucide-react';

const Models = ({
  fields,
  values,
}: {
  fields: ModelProviderUISection[];
  values: ConfigModelProvider[];
}) => {
  const [providers, setProviders] = useState<ConfigModelProvider[]>(values);

  return (
    <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
      <div className="flex flex-col gap-y-4">
        <h3 className="text-xs uppercase tracking-wider text-black/45 dark:text-white/45">
          Модели по умолчанию
        </h3>
        <ModelSelect
          providers={values.filter((p) =>
            p.chatModels.some((m) => m.key != 'error'),
          )}
          type="chat"
        />
        <ModelSelect
          providers={values.filter((p) =>
            p.embeddingModels.some((m) => m.key != 'error'),
          )}
          type="embedding"
        />
      </div>
      <div className="border-t border-light-200 dark:border-dark-200" />
      <div className="flex flex-row items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-black/45 dark:text-white/45">
          Подключения
        </p>
        <AddProvider modelProviders={fields} setProviders={setProviders} />
      </div>
      <div className="flex flex-col gap-y-4">
        {providers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-light-200 px-4 py-12 dark:border-dark-200">
            <div className="mb-3 rounded-full bg-brand-tintLight p-3 dark:bg-brand-tintDark">
              <Plug2
                size={22}
                strokeWidth={1.5}
                className="text-brand-onTintLight dark:text-brand-onTintDark"
              />
            </div>
            <p className="mb-1 text-sm font-medium text-black/80 dark:text-white/80">
              Подключений пока нет
            </p>
            <p className="mb-4 max-w-sm text-center text-xs text-black/50 dark:text-white/50">
              Добавьте первое подключение: OpenAI, Anthropic, Ollama и другие.
            </p>
          </div>
        ) : (
          providers.map((provider) => (
            <ModelProvider
              key={`provider-${provider.id}`}
              fields={
                (fields.find((f) => f.key === provider.type)?.fields ??
                  []) as UIConfigField[]
              }
              modelProvider={provider}
              setProviders={setProviders}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Models;
