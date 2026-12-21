import JobCard from '@/modules/jobs/components/JobCard';
import { mockVacancies } from '@/modules/jobs/mocks';

const Page = () => {
  const selected = mockVacancies[0];

  return (
    <div className="flex gap-4 pt-6 pb-24 lg:pb-6">
      <aside className="hidden lg:block w-52 shrink-0">
        <h2 className="mb-3 text-sm font-medium text-black/70 dark:text-white/70">
          Фильтры
        </h2>
        <p className="text-xs text-black/50 dark:text-white/50">
          Появятся в фазе 2
        </p>
      </aside>

      <section className="flex-1 min-w-0 flex flex-col gap-3">
        <h1 className="text-2xl font-medium text-black dark:text-white">
          Вакансии
        </h1>
        {mockVacancies.map((v) => (
          <JobCard key={v.id} vacancy={v} selected={v.id === selected.id} />
        ))}
      </section>

      <aside className="hidden xl:block w-80 shrink-0 rounded-xl border border-light-200 dark:border-dark-200 p-4">
        <h2 className="font-medium text-black dark:text-white">
          {selected.title}
        </h2>
        <p className="text-sm text-black/60 dark:text-white/60">
          {selected.company}
        </p>
      </aside>
    </div>
  );
};

export default Page;
