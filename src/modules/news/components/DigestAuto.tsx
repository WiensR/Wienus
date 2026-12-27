'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { getChatModel } from '@/modules/core/chatModel';
import { setDigestAuto } from '../digestActions';

const DigestAuto = ({ initialEnabled }: { initialEnabled: boolean }) => {
  const [isEnabled, setIsEnabled] = useState(initialEnabled);

  const handleChange = async (enabled: boolean) => {
    setIsEnabled(enabled);
    try {
      const result = await setDigestAuto({ enabled, model: getChatModel() });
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
        className="accent-brand dark:accent-brand-hover"
      />
      Собирать дайджест раз в день, пока Vane запущен
    </label>
  );
};

export default DigestAuto;
