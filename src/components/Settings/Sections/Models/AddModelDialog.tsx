import { Dialog, DialogPanel } from '@headlessui/react';
import { Loader2, Plus } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ConfigModelProvider } from '@/lib/config/types';
import { toast } from 'sonner';

const AddModel = ({
  providerId,
  setProviders,
  type,
}: {
  providerId: string;
  setProviders: React.Dispatch<React.SetStateAction<ConfigModelProvider[]>>;
  type: 'chat' | 'embedding';
}) => {
  const [open, setOpen] = useState(false);
  const [modelName, setModelName] = useState('');
  const [modelKey, setModelKey] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/providers/${providerId}/models`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: modelName,
          key: modelKey,
          type: type,
        }),
      });

      if (!res.ok) {
        throw new Error('Не удалось добавить модель');
      }

      setProviders((prev) =>
        prev.map((provider) => {
          if (provider.id === providerId) {
            const newModel = { name: modelName, key: modelKey };
            return {
              ...provider,
              chatModels:
                type === 'chat'
                  ? [...provider.chatModels, newModel]
                  : provider.chatModels,
              embeddingModels:
                type === 'embedding'
                  ? [...provider.embeddingModels, newModel]
                  : provider.embeddingModels,
            };
          }
          return provider;
        }),
      );

      toast.success('Модель добавлена');
      setModelName('');
      setModelKey('');
      setOpen(false);
    } catch (error) {
      console.error('Error adding model:', error);
      toast.error('Не удалось добавить модель');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-brand transition-colors duration-100 hover:bg-brand-tintLight hover:text-brand-onTintLight dark:text-brand-hover dark:hover:bg-brand-tintDark dark:hover:text-brand-onTintDark"
      >
        <Plus size={12} />
        <span>Добавить</span>
      </button>
      <AnimatePresence>
        {open && (
          <Dialog
            static
            open={open}
            onClose={() => setOpen(false)}
            className="relative z-[60]"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black/50"
            >
              <DialogPanel className="mx-4 flex max-h-[85vh] w-full flex-col rounded-2xl border border-light-200 bg-light-primary lg:w-[600px] dark:border-dark-200 dark:bg-dark-primary">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="font-semibold text-black dark:text-white">
                    Новая {type === 'chat' ? 'языковая' : 'embedding-'}модель
                  </h3>
                </div>
                <div className="border-t border-light-200 dark:border-dark-200" />
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <form
                    onSubmit={handleSubmit}
                    className="flex flex-col h-full"
                  >
                    <div className="flex flex-col space-y-4 flex-1">
                      <div className="flex flex-col items-start space-y-2">
                        <label className="text-xs text-black/70 dark:text-white/70">
                          Название модели*
                        </label>
                        <input
                          value={modelName}
                          onChange={(e) => setModelName(e.target.value)}
                          className="w-full rounded-lg border border-light-200 dark:border-dark-200 bg-light-primary dark:bg-dark-primary px-3 py-2 text-[13px] text-black placeholder:text-black/40 transition-colors focus-visible:border-brand focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand dark:text-white dark:placeholder:text-white/40 dark:focus-visible:border-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                          placeholder="Например, GPT-4"
                          type="text"
                          required
                        />
                      </div>
                      <div className="flex flex-col items-start space-y-2">
                        <label className="text-xs text-black/70 dark:text-white/70">
                          Ключ модели*
                        </label>
                        <input
                          value={modelKey}
                          onChange={(e) => setModelKey(e.target.value)}
                          className="w-full rounded-lg border border-light-200 dark:border-dark-200 bg-light-primary dark:bg-dark-primary px-3 py-2 text-[13px] text-black placeholder:text-black/40 transition-colors focus-visible:border-brand focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand dark:text-white dark:placeholder:text-white/40 dark:focus-visible:border-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                          placeholder="Например, gpt-4"
                          type="text"
                          required
                        />
                      </div>
                    </div>
                    <div className="-mx-6 my-4 border-t border-light-200 dark:border-dark-200" />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-brand-hover disabled:opacity-60 dark:text-dark-primary"
                      >
                        {loading ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          'Добавить модель'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </DialogPanel>
            </motion.div>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
};

export default AddModel;
