'use client';

import { cn } from '@/lib/utils';
import { jobStages, stageLabels, type JobStage } from '../types';

type StageBlockProps = {
  stage: JobStage;
  nextStepAt: string | null;
  onChange: (stage: JobStage, nextStepAt: string | null) => void;
};

const today = () => new Date().toISOString().slice(0, 10);

const StageBlock = ({ stage, nextStepAt, onChange }: StageBlockProps) => {
  const overdue = nextStepAt !== null && nextStepAt < today();

  return (
    <div className="mt-4 rounded-lg border border-light-200 p-3 dark:border-dark-200">
      <p className="text-xs font-medium text-black/60 dark:text-white/60">
        Отклик
      </p>

      <label className="mt-2 block text-xs text-black/50 dark:text-white/50">
        Этап
        <select
          value={stage}
          onChange={(e) => onChange(e.target.value as JobStage, nextStepAt)}
          className="mt-1 w-full rounded-lg border border-light-200 bg-white px-2 py-1.5 text-sm text-black dark:border-dark-200 dark:bg-dark-200 dark:text-white"
        >
          {jobStages.map((value) => (
            <option key={value} value={value}>
              {stageLabels[value]}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-3 block text-xs text-black/50 dark:text-white/50">
        Следующий шаг{' '}
        {overdue && (
          <span className="text-yellow-700 dark:text-yellow-400">· пора</span>
        )}
        <input
          type="date"
          value={nextStepAt ?? ''}
          onChange={(e) => onChange(stage, e.target.value || null)}
          className={cn(
            'mt-1 w-full rounded-lg border border-light-200 bg-white px-2 py-1.5 text-sm text-black dark:border-dark-200 dark:bg-dark-200 dark:text-white',
            overdue && 'border-yellow-600 dark:border-yellow-400',
          )}
        />
      </label>
    </div>
  );
};

export default StageBlock;
