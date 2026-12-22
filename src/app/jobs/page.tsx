import JobsView from '@/modules/jobs/components/JobsView';
import { getJobs } from '@/modules/jobs/db/queries';

const Page = () => {
  const { vacancies, states } = getJobs();

  return <JobsView vacancies={vacancies} initialStates={states} />;
};

export default Page;
