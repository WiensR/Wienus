import { ArrowLeftRight, Repeat } from 'lucide-react';

const Rewrite = ({
  rewrite,
  messageId,
}: {
  rewrite: (messageId: string) => void;
  messageId: string;
}) => {
  return (
    <button
      onClick={() => rewrite(messageId)}
      className="p-2 text-ink rounded-full hover:bg-light-raised dark:hover:bg-dark-raised transition-colors duration-100 hover:text-ink flex flex-row items-center space-x-1"
    >
      <Repeat size={16} />
    </button>
  );
};
1;
export default Rewrite;
