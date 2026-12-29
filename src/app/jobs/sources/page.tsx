import Link from 'next/link';
import LinkForm from '@/modules/core/ui/LinkForm';
import { addSource } from '@/modules/jobs/sourceActions';
import SourceItem from '@/modules/jobs/components/SourceItem';
import type { SourceKind } from '@/modules/jobs/types';
import CollectButton from '@/modules/jobs/components/CollectButton';
import AutoCollect from '@/modules/jobs/components/AutoCollect';
import { getJobSettings, getSources } from '@/modules/jobs/db/queries';
import FindChannels from '@/modules/jobs/components/FindChannels';

const GROUPS: { kind: SourceKind; title: string; hint: string }[] = [
  {
    kind: 'telegram',
    title: 'Публичные каналы',
    hint: 'Читаем последние посты и ищем вакансии',
  },
  {
    kind: 'rss',
    title: 'Сайты',
    hint: 'RSS-ленты и поиск на Хабр Карьере',
  },
  {
    kind: 'email',
    title: 'Почта',
    hint: 'Подписки hh.ru: читаем письма и достаём ссылки на вакансии',
  },
  {
    kind: 'manual',
    title: 'Проверять вручную',
    hint: 'Закрытые каналы и сайты. Раз в неделю напомним заглянуть',
  },
];

const Page = () => {
  const sources = getSources();

  const { autoCollect, lastRunAt, lastRunInfo } = getJobSettings();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-brand hover:underline"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-6 text-2xl font-medium text-ink">
        Источники
      </h1>

      <LinkForm saveAction={addSource} />

      <FindChannels />

      <CollectButton sources={sources.filter((s) => s.kind !== 'manual')} />

      <AutoCollect initialEnabled={autoCollect} />
      {lastRunAt && (
        <p className="mt-1 text-xs text-ink-secondary">
          Последний сбор по расписанию{' '}
          {new Date(lastRunAt).toLocaleString('ru-RU')}, {lastRunInfo}
        </p>
      )}

      {GROUPS.map((group) => {
        const items = sources.filter((s) => s.kind === group.kind);

        return (
          <section key={group.kind} className="mt-8">
            <h2 className="font-medium text-ink">
              {group.title} ({items.length})
            </h2>
            <p className="mb-3 text-xs text-ink-secondary">
              {group.hint}
            </p>
            <ul className="flex flex-col gap-2">
              {items.map((source) => (
                <SourceItem key={source.id} source={source} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default Page;
