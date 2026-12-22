'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { saveModels } from '../modelActions';
import type { ModelRef } from '../llm';

type ProviderOption = {
  id: string;
  name: string;
  chatModels: { key: string; name: string }[];
  embeddingModels: { key: string; name: string }[];
};

type ModelSettingsFormProps = {
  providers: ProviderOption[];
  initialChatModel: ModelRef | null;
  initialEmbeddingModel: ModelRef | null;
};

const selectClass =
  'mt-1 w-full rounded-lg border border-light-200 bg-white px-2 py-1.5 text-sm text-black dark:border-dark-200 dark:bg-dark-200 dark:text-white';

const toValue = (model: ModelRef | null) =>
  model ? `${model.providerId}::${model.key}` : '';

const fromValue = (value: string): ModelRef | null => {
  if (!value) return null;
  const [providerId, ...rest] = value.split('::');
  return { providerId, key: rest.join('::') };
};

const ModelSettingsForm = ({
  providers,
  initialChatModel,
  initialEmbeddingModel,
}: ModelSettingsFormProps) => {
  const [pending, startTransition] = useTransition();
  const [chatValue, setChatValue] = useState(toValue(initialChatModel));
  const [embeddingValue, setEmbeddingValue] = useState(
    toValue(initialEmbeddingModel),
  );

  const submit = () => {
    startTransition(async () => {
      try {
        const result = await saveModels({
          chatModel: fromValue(chatValue),
          embeddingModel: fromValue(embeddingValue),
        });
        if (result.ok) toast.success('Модели сохранены');
        else toast.error(result.error);
      } catch {
        toast.error('Сервер не ответил, попробуй ещё раз');
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <label className="block text-sm text-black/70 dark:text-white/70">
        Модель чата (дайджесты, оценка вакансий)
        <select
          value={chatValue}
          onChange={(e) => setChatValue(e.target.value)}
          className={selectClass}
        >
          <option value="">не выбрана</option>
          {providers.map((provider) => (
            <optgroup key={provider.id} label={provider.name}>
              {provider.chatModels.map((model) => (
                <option
                  key={`${provider.id}::${model.key}`}
                  value={`${provider.id}::${model.key}`}
                >
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <label className="block text-sm text-black/70 dark:text-white/70">
        Модель эмбеддингов (ранжирование новостей)
        <select
          value={embeddingValue}
          onChange={(e) => setEmbeddingValue(e.target.value)}
          className={selectClass}
        >
          <option value="">не выбрана</option>
          {providers.map((provider) => (
            <optgroup key={provider.id} label={provider.name}>
              {provider.embeddingModels.map((model) => (
                <option
                  key={`${provider.id}::${model.key}`}
                  value={`${provider.id}::${model.key}`}
                >
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="self-start rounded-lg border border-light-200 px-3 py-2 text-sm text-black/80 hover:bg-light-200 disabled:opacity-60 dark:border-dark-200 dark:text-white/80 dark:hover:bg-dark-200"
      >
        {pending ? 'Сохраняю…' : 'Сохранить'}
      </button>
    </div>
  );
};

export default ModelSettingsForm;
