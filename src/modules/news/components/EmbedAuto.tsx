'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { getEmbeddingModel } from '@/modules/core/chatModel';
import { setEmbedAuto } from '../embedActions';

const EmbedAuto = ({ initialEnabled }: { initialEnabled: boolean }) => {
  const [isEnabled, setIsEnabled] = useState(initialEnabled);

  const handleChange = async (enabled: boolean) => {
    setIsEnabled(enabled);

    try {
      const result = await setEmbedAuto({
        enabled,
        model: getEmbeddingModel(),
      });
      if (result.ok) return;
      toast.error(result.error);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    }

    setIsEnabled(!enabled);
  };

  return (
    <label className="flex items-center gap-2 text-xs text-black/70 dark:text-white/70">
      <input
        type="checkbox"
        checked={isEnabled}
        onChange={(e) => handleChange(e.target.checked)}
        className="accent-sky-600"
      />
      Считать эмбеддинги новых новостей при обновлении
    </label>
  );
};

export default EmbedAuto;
