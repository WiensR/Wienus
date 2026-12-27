import Link from 'next/link';
import LinkForm from '@/modules/core/ui/LinkForm';
import { addFeed } from '@/modules/news/actions';
import FeedItem from '@/modules/news/components/FeedItem';
import TopicForm from '@/modules/news/components/TopicForm';
import { getFeeds } from '@/modules/news/db/queries';

const headingClass =
  'mb-2 mt-6 text-[13px] font-medium uppercase tracking-wider text-black/45 dark:text-white/45';

const Page = () => {
  const feeds = getFeeds();

  return (
    <div className="mx-auto w-full max-w-[760px] pt-6 pb-24">
      <Link
        href="/news"
        className="text-[13px] text-brand transition-colors duration-100 hover:text-brand-hover dark:text-brand-hover"
      >
        ← К новостям
      </Link>
      <h1 className="mt-2 text-[20px] font-semibold leading-7 tracking-[-0.2px] text-black dark:text-white">
        Подписки
      </h1>

      <h2 className={headingClass}>Следить за темой</h2>
      <TopicForm />

      <h2 className={headingClass}>Следить за сайтом или каналом</h2>
      <LinkForm saveAction={addFeed} />

      <h2 className={headingClass}>Мои подписки ({feeds.length})</h2>
      <ul className="flex flex-col gap-2">
        {feeds.map((feed) => (
          <FeedItem key={feed.id} feed={feed} />
        ))}
      </ul>
    </div>
  );
};

export default Page;
