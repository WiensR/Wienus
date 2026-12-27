'use client';

import { useEffect, useState } from 'react';
import { Code2, GitCompare, Briefcase, Link as LinkIcon } from 'lucide-react';
import EmptyChatMessageInput from './EmptyChatMessageInput';
import WeatherWidget from './WeatherWidget';
import NewsArticleWidget from './NewsArticleWidget';
import SettingsButtonMobile from '@/components/Settings/SettingsButtonMobile';
import ChatModelChip from './MessageInputActions/ChatModelChip';
import ModeSwitch from './MessageInputActions/ModeSwitch';
import { useChat } from '@/lib/hooks/useChat';
import {
  getShowNewsWidget,
  getShowWeatherWidget,
} from '@/lib/config/clientRegistry';

const suggestions = [
  { icon: Code2, text: 'Объясни замыкания' },
  { icon: GitCompare, text: 'Сравни Pinia и Redux' },
  { icon: Briefcase, text: 'Найди вакансии Senior Frontend' },
  { icon: LinkIcon, text: 'Разбери статью по ссылке' },
];

const EmptyChat = () => {
  const { sendMessage } = useChat();
  const [showWeather, setShowWeather] = useState(() =>
    typeof window !== 'undefined' ? getShowWeatherWidget() : true,
  );
  const [showNews, setShowNews] = useState(() =>
    typeof window !== 'undefined' ? getShowNewsWidget() : true,
  );

  useEffect(() => {
    const updateWidgetVisibility = () => {
      setShowWeather(getShowWeatherWidget());
      setShowNews(getShowNewsWidget());
    };

    updateWidgetVisibility();

    window.addEventListener('client-config-changed', updateWidgetVisibility);
    window.addEventListener('storage', updateWidgetVisibility);

    return () => {
      window.removeEventListener(
        'client-config-changed',
        updateWidgetVisibility,
      );
      window.removeEventListener('storage', updateWidgetVisibility);
    };
  }, []);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[760px] flex-col px-0 py-5">
      <div className="absolute right-2 top-2 lg:hidden">
        <SettingsButtonMobile />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <ChatModelChip />
        <ModeSwitch />
      </div>

      <section className="my-auto flex flex-col items-center justify-center gap-6 py-12">
        <h1 className="text-center text-[28px] font-semibold leading-9 tracking-[-0.4px] text-black dark:text-white">
          Чем помочь?
        </h1>

        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
          {suggestions.map(({ icon: Icon, text }) => (
            <button
              key={text}
              type="button"
              onClick={() => sendMessage(text)}
              className="inline-flex items-center gap-3 rounded-lg border border-light-200 bg-light-secondary px-4 py-3 text-left transition-colors duration-100 hover:border-brand hover:bg-light-raised dark:border-dark-200 dark:bg-dark-secondary dark:hover:border-brand dark:hover:bg-dark-raised"
            >
              <Icon
                size={16}
                strokeWidth={1.5}
                className="shrink-0 text-brand dark:text-brand-hover"
              />
              <span className="text-sm font-medium text-black dark:text-white">
                {text}
              </span>
            </button>
          ))}
        </div>

        {(showWeather || showNews) && (
          <div className="mt-2 flex w-full flex-col gap-4 sm:flex-row sm:justify-center">
            {showWeather && (
              <div className="w-full flex-1">
                <WeatherWidget />
              </div>
            )}
            {showNews && (
              <div className="w-full flex-1">
                <NewsArticleWidget />
              </div>
            )}
          </div>
        )}
      </section>

      <div className="w-full">
        <EmptyChatMessageInput />
      </div>
    </div>
  );
};

export default EmptyChat;
