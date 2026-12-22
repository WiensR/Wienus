'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { fieldClass } from '@/modules/core/ui/fieldClass';
import { saveProfile } from '../profileActions';
import type { Profile, WorkFormat } from '../types';

const FORMATS: { value: WorkFormat; label: string }[] = [
  { value: 'remote', label: 'Удалённо' },
  { value: 'hybrid', label: 'Гибрид' },
  { value: 'office', label: 'Офис' },
];

type FieldProps = {
  label: string;
  hint?: string;
  children: ReactNode;
};

const Field = ({ label, hint, children }: FieldProps) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-medium text-black dark:text-white">
      {label}
    </span>
    {children}
    {hint && (
      <span className="text-xs text-black/50 dark:text-white/50">{hint}</span>
    )}
  </label>
);

type ProfileFormProps = {
  profile: Profile;
};

const ProfileForm = ({ profile }: ProfileFormProps) => {
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setIsPending(true);

    try {
      const result = await saveProfile(form);

      if (result.ok) toast.success('Профиль сохранён');
      else toast.error(result.error);
    } catch {
      toast.error('Сервер не ответил, попробуй ещё раз');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl pt-6 pb-24">
      <Link
        href="/jobs"
        className="text-sm text-sky-600 hover:underline dark:text-sky-400"
      >
        ← К вакансиям
      </Link>
      <h1 className="mt-2 mb-6 text-2xl font-medium text-black dark:text-white">
        Мой профиль
      </h1>

      <fieldset
        disabled={isPending}
        className="flex min-w-0 flex-col gap-5 disabled:opacity-60"
      >
        <Field label="Навыки" hint="Через запятую, самые сильные первыми">
          <textarea
            name="skills"
            rows={3}
            defaultValue={profile.skills.join(', ')}
            placeholder="Vue 3, TypeScript, Pinia"
            className={fieldClass}
          />
        </Field>

        <Field label="Зарплата от, рублей в месяц">
          <input
            name="salaryFrom"
            inputMode="numeric"
            defaultValue={profile.salaryFrom ?? ''}
            placeholder="300000"
            className={fieldClass}
          />
        </Field>

        <div
          role="group"
          aria-label="Формат работы"
          className="flex flex-wrap gap-4"
        >
          {FORMATS.map((f) => (
            <label
              key={f.value}
              className="flex items-center gap-2 text-sm text-black/80 dark:text-white/80"
            >
              <input
                type="checkbox"
                name="formats"
                value={f.value}
                defaultChecked={profile.formats.includes(f.value)}
                className="accent-sky-600"
              />
              {f.label}
            </label>
          ))}
        </div>

        <Field
          label="Пожелания"
          hint="Что важно и чего избегать: домен, команда, легаси, переработки"
        >
          <textarea
            name="notes"
            rows={4}
            defaultValue={profile.notes}
            className={fieldClass}
          />
        </Field>

        <Field
          label="Резюме"
          hint="Текст целиком, но без телефона, почты и адреса: для оценки они не нужны"
        >
          <textarea
            name="resume"
            rows={14}
            defaultValue={profile.resume}
            className={fieldClass}
          />
        </Field>

        <button
          type="submit"
          className="self-start rounded-lg bg-sky-600 px-4 py-2 text-sm text-white hover:bg-sky-700"
        >
          {isPending ? 'Сохраняю…' : 'Сохранить'}
        </button>
      </fieldset>
    </form>
  );
};

export default ProfileForm;
