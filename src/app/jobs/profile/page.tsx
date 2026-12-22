import ProfileForm from '@/modules/jobs/components/ProfileForm';
import { getProfile } from '@/modules/jobs/db/queries';

const Page = () => <ProfileForm profile={getProfile()} />;

export default Page;
