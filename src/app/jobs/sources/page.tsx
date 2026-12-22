import Link from 'next/link';
import SourceForm from '@/modules/jobs/components/SourceForm';
import SourceItem from '@/modules/jobs/components/SourceItem';
import { getSources } from '@/modules/jobs/db/queries';
import type { SourceKind } from '@/modules/jobs/types';
import CollectButton from '@/modules/jobs/components/CollectButton';

const GROUPS: { kind: SourceKind; title: string; hint: string }[] = [
  {
    kind: 'telegram',
    title: 'Публичные каналы',
    hint: 'Читаем последние посты и ищем вакансии',
  },
  {
    kind: 'manual',
    title: 'Проверять вручную',
    hint: 'Закрытые каналы и сайты. Раз в неделю напомним заглянуть',
  },
];

const Page = () => {
  const sources = getSources();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-6 text-2xl font-medium text-black dark:text-white">
        Источники
      </h1>

      <SourceForm />

      <CollectButton sources={sources.filter((s) => s.kind === 'telegram')} />

      {GROUPS.map((group) => {
        const items = sources.filter((s) => s.kind === group.kind);

        return (
          <section key={group.kind} className="mt-8">
            <h2 className="font-medium text-black dark:text-white">
              {group.title} ({items.length})
            </h2>
            <p className="mb-3 text-xs text-black/50 dark:text-white/50">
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
