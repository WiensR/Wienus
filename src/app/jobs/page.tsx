import JobsView from '@/modules/jobs/components/JobsView';
import { getEvents, getJobs, getSources } from '@/modules/jobs/db/queries';
import { getCompanies } from '@/modules/jobs/company/queries';

const Page = () => {
  const { vacancies, states } = getJobs();
  const dueSources = getSources().filter((s) => s.isDue).length;

  return (
    <JobsView
      vacancies={vacancies}
      initialStates={states}
      initialEvents={getEvents()}
      companies={getCompanies()}
      dueSources={dueSources}
    />
  );
};

export default Page;
