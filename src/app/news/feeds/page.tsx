import Link from 'next/link';
import LinkForm from '@/modules/core/ui/LinkForm';
import { addFeed } from '@/modules/news/actions';
import FeedItem from '@/modules/news/components/FeedItem';
import TopicForm from '@/modules/news/components/TopicForm';
import { getFeeds } from '@/modules/news/db/queries';

const headingClass = 'mt-6 mb-2 font-medium text-black dark:text-white';

const Page = () => {
  const feeds = getFeeds();

  return (
    <div className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/news"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← К новостям
      </Link>
      <h1 className="mt-2 text-2xl font-medium text-black dark:text-white">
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
