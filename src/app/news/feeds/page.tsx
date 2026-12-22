import Link from 'next/link';
import LinkForm from '@/modules/core/ui/LinkForm';
import { addFeed } from '@/modules/news/actions';
import FeedItem from '@/modules/news/components/FeedItem';
import { getFeeds } from '@/modules/news/db/queries';

const Page = () => (
  <div className="mx-auto max-w-2xl pt-6 pb-24">
    <Link
      href="/news"
      className="text-sm text-sky-600 hover:underline dark:text-sky-400"
    >
      ← К новостям
    </Link>
    <h1 className="mt-2 mb-6 text-2xl font-medium text-black dark:text-white">
      Подписки
    </h1>

    <LinkForm saveAction={addFeed} />

    <ul className="mt-6 flex flex-col gap-2">
      {getFeeds().map((feed) => (
        <FeedItem key={feed.id} feed={feed} />
      ))}
    </ul>
  </div>
);

export default Page;
