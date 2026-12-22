import JobsView from '@/modules/jobs/components/JobsView';
import { getJobs, getSources } from '@/modules/jobs/db/queries';

const Page = () => {
  const { vacancies, states } = getJobs();

  const dueSources = getSources().filter((s) => s.isDue).length;

  return (
    <JobsView
      vacancies={vacancies}
      initialStates={states}
      dueSources={dueSources}
    />
  );
};

export default Page;
