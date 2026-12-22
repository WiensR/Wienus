import { useEffect, useRef, useState } from 'react';

type Progress = { current: number; total: number };

export const useQueue = () => {
  const [progress, setProgress] = useState<Progress | null>(null);
  const stopRef = useRef(false);

  const stop = () => {
    stopRef.current = true;
  };

  useEffect(() => stop, []);

  const run = async <T>(items: T[], task: (item: T) => Promise<void>) => {
    stopRef.current = false;

    for (const [i, item] of items.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: items.length });
      await task(item);
    }

    setProgress(null);
  };

  return { progress, run, stop };
};
