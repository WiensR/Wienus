'use client';

import { stageLabels, type VacancyEvent } from '../types';

type EventLogProps = {
  events: VacancyEvent[];
};

const EventLog = ({ events }: EventLogProps) => {
  if (events.length === 0) return null;

  return (
    <details className="mt-3 rounded-lg bg-light-secondary p-3 text-sm dark:bg-dark-secondary">
      <summary className="cursor-pointer font-medium text-black dark:text-white">
        История ({events.length})
      </summary>
      <ul className="mt-2 flex flex-col gap-1">
        {events.map((event) => (
          <li key={event.id} className="text-black/70 dark:text-white/70">
            <span className="tabular-nums text-black/50 dark:text-white/50">
              {event.createdAt.slice(0, 10)}
            </span>{' '}
            {stageLabels[event.stage]}
          </li>
        ))}
      </ul>
    </details>
  );
};

export default EventLog;
