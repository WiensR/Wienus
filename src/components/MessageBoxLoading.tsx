import { Skeleton } from './ui/Skeleton';

const MessageBoxLoading = () => (
  <div className="w-full space-y-2 rounded-lg py-3 lg:w-9/12" aria-busy="true" aria-label="Печатает ответ">
    <Skeleton className="h-2.5 w-full" />
    <Skeleton className="h-2.5 w-9/12" />
    <Skeleton className="h-2.5 w-10/12" />
  </div>
);

export default MessageBoxLoading;
