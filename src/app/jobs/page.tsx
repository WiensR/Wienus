import JobsView from '@/modules/jobs/components/JobsView';
import { mockVacancies } from '@/modules/jobs/mocks';

const Page = () => <JobsView vacancies={mockVacancies} />;

export default Page;
