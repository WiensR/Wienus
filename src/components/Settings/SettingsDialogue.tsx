import { Dialog, DialogPanel } from '@headlessui/react';
import {
  ArrowLeft,
  BrainCog,
  ChevronLeft,
  ExternalLink,
  Search,
  Sliders,
  ToggleRight,
} from 'lucide-react';
import Preferences from './Sections/Preferences';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from '../ui/Skeleton';
import { cn } from '@/lib/utils';
import Models from './Sections/Models/Section';
import SearchSection from './Sections/Search';
import Select from '@/components/ui/Select';
import Personalization from './Sections/Personalization';

const sections = [
  {
    key: 'preferences',
    name: 'Оформление',
    description: 'Тема, плотность интерфейса и прочие предпочтения.',
    icon: Sliders,
    component: Preferences,
    dataAdd: 'preferences',
  },
  {
    key: 'personalization',
    name: 'Персонализация',
    description: 'Поведение и тон модели в ответах.',
    icon: ToggleRight,
    component: Personalization,
    dataAdd: 'personalization',
  },
  {
    key: 'models',
    name: 'Провайдеры и модели',
    description: 'Локальные и облачные подключения для чата и исследований.',
    icon: BrainCog,
    component: Models,
    dataAdd: 'modelProviders',
  },
  {
    key: 'search',
    name: 'Поиск',
    description: 'Поисковые системы, глубина и параметры выдачи.',
    icon: Search,
    component: SearchSection,
    dataAdd: 'search',
  },
];

const SettingsDialogue = ({
  isOpen,
  setIsOpen,
  initialSection,
}: {
  isOpen: boolean;
  setIsOpen: (active: boolean) => void;
  initialSection?: string;
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [config, setConfig] = useState<any>(null);
  const [activeSection, setActiveSection] = useState<string>(
    initialSection && sections.some((s) => s.key === initialSection)
      ? initialSection
      : sections[0].key,
  );
  const [selectedSection, setSelectedSection] = useState(sections[0]);

  useEffect(() => {
    setSelectedSection(sections.find((s) => s.key === activeSection)!);
  }, [activeSection]);

  useEffect(() => {
    if (isOpen && initialSection && sections.some((s) => s.key === initialSection)) {
      setActiveSection(initialSection);
    }
  }, [isOpen, initialSection]);

  useEffect(() => {
    if (isOpen) {
      const fetchConfig = async () => {
        try {
          const res = await fetch('/api/config', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          const data = await res.json();

          setConfig(data);
        } catch (error) {
          console.error('Error fetching config:', error);
          toast.error('Failed to load configuration.');
        } finally {
          setIsLoading(false);
        }
      };

      fetchConfig();
    }
  }, [isOpen]);

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      className="relative z-50"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.1 }}
        className="fixed inset-0 flex h-screen w-screen items-center justify-center bg-black/50 p-4"
      >
        <DialogPanel className="flex h-[calc(100vh-2%)] w-[calc(100vw-2%)] flex-col space-y-4 overflow-hidden rounded-2xl border border-light-200 bg-light-secondary dark:border-dark-200 dark:bg-dark-secondary md:h-[calc(100vh-7%)] md:w-[calc(100vw-7%)] lg:h-[calc(100vh-16%)] lg:w-[calc(100vw-30%)]">
          {isLoading ? (
            <div className="flex h-full w-full overflow-hidden" aria-busy="true">
              <div className="hidden w-[240px] shrink-0 flex-col gap-2 border-r border-light-200 p-3 dark:border-dark-200 lg:flex">
                <Skeleton className="mb-4 h-8 w-24" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-64" />
                <Skeleton className="mt-4 h-24 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            </div>
          ) : (
            <div className="flex flex-1 inset-0 h-full overflow-hidden">
              <div className="hidden h-full w-[240px] flex-col justify-between overflow-y-auto border-r border-light-200 px-3 pt-3 dark:border-dark-200 lg:flex">
                <div className="flex flex-col">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="group flex flex-row items-center rounded-lg p-2 transition-colors duration-100 hover:bg-light-raised dark:hover:bg-dark-raised"
                  >
                    <ChevronLeft
                      size={18}
                      strokeWidth={1.5}
                      className="text-ink-secondary transition-colors duration-100 group-hover:text-ink"
                    />
                    <p className="text-[14px] text-ink-secondary transition-colors duration-100 group-hover:text-ink">
                      Назад
                    </p>
                  </button>

                  <div className="flex flex-col items-start space-y-1 mt-8">
                    {sections.map((section) => (
                      <button
                        key={section.dataAdd}
                        className={cn(
                          'flex w-full flex-row items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors duration-100',
                          activeSection === section.key
                            ? 'border-l-2 border-brand bg-light-raised font-medium text-ink  dark:bg-dark-raised'
                            : 'border-l-2 border-transparent text-ink-secondary hover:bg-light-raised hover:text-ink dark:hover:bg-dark-raised',
                        )}
                        onClick={() => setActiveSection(section.key)}
                      >
                        <section.icon size={17} />
                        <p>{section.name}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col space-y-1 py-[18px] px-2">
                  <p className="font-mono text-[11px] text-ink-muted">
                    версия {process.env.NEXT_PUBLIC_VERSION}
                  </p>
                  <a
                    href="https://github.com/itzcrazykns/vane"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-row items-center space-x-1 text-xs text-ink-secondary transition-colors duration-100 hover:text-ink"
                  >
                    <span>GitHub</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
              <div className="w-full flex flex-col overflow-hidden">
                <div className="flex flex-row lg:hidden w-full justify-between px-[20px] my-4 flex-shrink-0">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="group mr-[40%] flex flex-row items-center rounded-lg hover:bg-light-raised dark:hover:bg-dark-raised"
                  >
                    <ArrowLeft
                      size={18}
                      className="text-ink-secondary transition-colors duration-100 group-hover:text-ink"
                    />
                  </button>
                  <Select
                    options={sections.map((section) => {
                      return {
                        value: section.key,
                        key: section.key,
                        label: section.name,
                      };
                    })}
                    value={activeSection}
                    onChange={(e) => {
                      setActiveSection(e.target.value);
                    }}
                    className="!text-xs lg:!text-sm"
                  />
                </div>
                {selectedSection.component && (
                  <div className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-shrink-0 border-b border-light-200 px-6 pb-5 lg:pt-6 dark:border-dark-200">
                      <div className="flex flex-col gap-0.5">
                        <h4 className="text-[17px] font-semibold text-ink">
                          {selectedSection.name}
                        </h4>
                        <p className="text-xs text-ink-secondary">
                          {selectedSection.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                      <selectedSection.component
                        fields={config.fields[selectedSection.dataAdd]}
                        values={config.values[selectedSection.dataAdd]}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogPanel>
      </motion.div>
    </Dialog>
  );
};

export default SettingsDialogue;
