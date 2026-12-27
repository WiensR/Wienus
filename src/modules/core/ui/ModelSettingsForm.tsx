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
  'mt-1.5 h-9 w-full rounded-lg border border-light-200 bg-light-primary px-3 text-[13px] text-black transition-colors focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-dark-200 dark:bg-dark-primary dark:text-white dark:focus:border-brand-hover';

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
      <label className="block text-xs text-black/60 dark:text-white/60">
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

      <label className="block text-xs text-black/60 dark:text-white/60">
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
        className="inline-flex h-9 items-center self-start rounded-lg bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-brand-hover disabled:opacity-60 dark:text-dark-primary"
      >
        {pending ? 'Сохраняю…' : 'Сохранить'}
      </button>
    </div>
  );
};

export default ModelSettingsForm;
