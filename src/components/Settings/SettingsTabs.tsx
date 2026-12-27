'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  BrainCircuit,
  Database,
  MessageCircle,
  Palette,
  Search,
  Settings2,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import SettingsDialogue from '@/components/Settings/SettingsDialogue';

type IconKey =
  | 'brain'
  | 'telegram'
  | 'backup'
  | 'providers'
  | 'search'
  | 'appearance'
  | 'personalization'
  | 'general';

const icons: Record<IconKey, typeof Search> = {
  brain: BrainCircuit,
  telegram: MessageCircle,
  backup: Database,
  providers: Settings2,
  search: Search,
  appearance: Palette,
  personalization: Sparkles,
  general: SlidersHorizontal,
};

type Pane = { id: string; label: string; icon: IconKey; node: ReactNode };
type VaneSection = { id: string; label: string; icon: IconKey };

const SettingsTabs = ({
  panes,
  vaneSections,
}: {
  panes: Pane[];
  vaneSections: VaneSection[];
}) => {
  const [active, setActive] = useState<string>(panes[0]?.id ?? '');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogSection, setDialogSection] = useState<string>('models');

  const current = panes.find((p) => p.id === active) ?? panes[0];

  return (
    <div className="flex flex-col lg:flex-row lg:gap-0">
      <aside className="flex shrink-0 flex-col gap-4 border-b border-light-200 pb-4 dark:border-dark-200 lg:w-60 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
        <h1 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-black dark:text-white">
          Настройки
        </h1>

        <nav aria-label="Разделы настроек" className="flex flex-col gap-1">
          {panes.map((pane) => {
            const Icon = icons[pane.icon];
            const isActive = pane.id === current?.id;
            return (
              <button
                key={pane.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActive(pane.id)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg border-l-2 px-3 py-2 text-left text-[13px] transition-colors duration-100',
                  isActive
                    ? 'border-brand bg-light-raised font-medium text-black dark:border-brand-hover dark:bg-dark-raised dark:text-white'
                    : 'border-transparent text-black/60 hover:bg-light-raised hover:text-black dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white',
                )}
              >
                <Icon size={15} strokeWidth={1.5} />
                {pane.label}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col gap-1 lg:mt-4">
          <p className="px-3 pb-1 text-[11px] uppercase tracking-wider text-black/35 dark:text-white/35">
            Vane
          </p>
          {vaneSections.map((section) => {
            const Icon = icons[section.icon];
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => {
                  setDialogSection(section.id);
                  setDialogOpen(true);
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-black/60 transition-colors duration-100 hover:bg-light-raised hover:text-black dark:text-white/60 dark:hover:bg-dark-raised dark:hover:text-white"
              >
                <Icon size={15} strokeWidth={1.5} />
                {section.label}
              </button>
            );
          })}
        </div>
      </aside>

      <section className="min-w-0 flex-1 pt-5 lg:max-w-3xl lg:pl-6 lg:pt-0">
        {current?.node}
      </section>

      {dialogOpen && (
        <SettingsDialogue
          isOpen={dialogOpen}
          setIsOpen={setDialogOpen}
          initialSection={dialogSection}
        />
      )}
    </div>
  );
};

export default SettingsTabs;
