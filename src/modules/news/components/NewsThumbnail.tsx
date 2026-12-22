'use client';

import { useState } from 'react';

type NewsThumbnailProps = {
  url: string;
};

const NewsThumbnail = ({ url }: NewsThumbnailProps) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-20 w-20 shrink-0 rounded-lg border border-light-200 object-cover dark:border-dark-200"
    />
  );
};

export default NewsThumbnail;
