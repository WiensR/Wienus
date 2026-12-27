import { Dialog, DialogPanel } from '@headlessui/react';
import { Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ConfigModelProvider } from '@/lib/config/types';
import { toast } from 'sonner';

const DeleteProvider = ({
  modelProvider,
  setProviders,
}: {
  modelProvider: ConfigModelProvider;
  setProviders: React.Dispatch<React.SetStateAction<ConfigModelProvider[]>>;
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/providers/${modelProvider.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error('Не удалось удалить провайдера');
      }

      setProviders((prev) => {
        return prev.filter((p) => p.id !== modelProvider.id);
      });

      toast.success('Подключение удалено');
    } catch (error) {
      console.error('Error deleting provider:', error);
      toast.error('Не удалось удалить подключение');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="group inline-flex h-7 w-7 items-center justify-center rounded transition-colors duration-100 hover:bg-light-raised dark:hover:bg-dark-raised"
        title="Удалить подключение"
      >
        <Trash2
          size={14}
          className="text-black/60 dark:text-white/60 group-hover:text-red-500 group-hover:dark:text-red-400"
        />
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
                    Удалить подключение
                  </h3>
                </div>
                <div className="border-t border-light-200 dark:border-dark-200" />
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <p className="text-sm text-black/60 dark:text-white/60">
                    Удалить подключение «{modelProvider.name}»? Действие необратимо, все
                    связанные модели тоже будут удалены.
                  </p>
                </div>
                <div className="px-6 py-6 flex justify-end space-x-2">
                  <button
                    disabled={loading}
                    onClick={() => setOpen(false)}
                    className="inline-flex h-9 items-center rounded-lg border border-light-200 px-4 text-[13px] text-black/70 transition-colors duration-100 hover:bg-light-raised dark:border-dark-200 dark:text-white/70 dark:hover:bg-dark-raised"
                  >
                    Отмена
                  </button>
                  <button
                    disabled={loading}
                    onClick={handleDelete}
                    className="inline-flex h-9 items-center rounded-lg bg-red-500 px-4 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-red-600 disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      'Удалить'
                    )}
                  </button>
                </div>
              </DialogPanel>
            </motion.div>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
};

export default DeleteProvider;
