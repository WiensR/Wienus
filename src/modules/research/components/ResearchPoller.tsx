'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const ResearchPoller = () => {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);

  return null;
};

export default ResearchPoller;
