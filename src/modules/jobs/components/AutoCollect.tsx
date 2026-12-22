'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { setAutoCollect } from '../sourceActions';

type AutoCollectProps = {
  initialEnabled: boolean;
};

const AutoCollect = ({ initialEnabled }: AutoCollectProps) => {
  const [isEnabled, setIsEnabled] = useState(initialEnabled);

  const handleChange = async (enabled: boolean) => {
    setIsEnabled(enabled);

    try {
      const result = await setAutoCollect({ enabled, model: getChatModel() });
      if (result.ok) return;
      toast.error(result.error);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    }

    setIsEnabled(!enabled);
  };

  return (
    <label className="mt-4 flex items-center gap-2 text-sm text-black/80 dark:text-white/80">
      <input
        type="checkbox"
        checked={isEnabled}
        onChange={(e) => handleChange(e.target.checked)}
        className="accent-sky-600"
      />
      Собирать и оценивать каждые 6 часов, пока Vane запущен
    </label>
  );
};

export default AutoCollect;
