'use client';

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { explainTerm, type TermExplanation } from '../actions';

type Pending = { term: string; x: number; y: number; start: number };
type Card = {
  term: string;
  x: number;
  y: number;
  loading: boolean;
  definition?: string;
  error?: string;
};

const DURATION = 2000;
const R = 11;
const CIRC = 2 * Math.PI * R;
const TYPE_SPEED = 60;

const studyHref = (term: string) =>
  `/?q=${encodeURIComponent(
    `Расскажи подробнее про «${term}»: что это, как работает и где применяется?`,
  )}`;

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const TermSelectionArea = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [progress, setProgress] = useState(0);
  const [card, setCard] = useState<Card | null>(null);
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState(0);

  const closeCard = () => setCard(null);

  useEffect(() => setMounted(true), []);

  // клик в любом месте вне карточки отменяет и кольцо, и попап, и запрос
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-term-card]')) return;

      requestId.current += 1;
      setPending(null);
      setCard(null);
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const handleMouseUp = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element | null;
    if (target?.closest('[data-term-card]')) return;

    const sel = window.getSelection();
    const root = ref.current;
    if (!root) return;

    if (
      !sel ||
      sel.isCollapsed ||
      !sel.anchorNode ||
      !sel.focusNode ||
      !root.contains(sel.anchorNode) ||
      !root.contains(sel.focusNode)
    ) {
      requestId.current += 1;
      setPending(null);
      closeCard();
      return;
    }

    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (text.length < 2 || text.length > 80) {
      requestId.current += 1;
      setPending(null);
      closeCard();
      return;
    }

    const box = sel.getRangeAt(0).getBoundingClientRect();

    requestId.current += 1;
    setCard(null);
    setPending({
      term: text,
      x: box.left + window.scrollX + box.width / 2,
      y: box.top + window.scrollY,
      start: performance.now(),
    });
  };

  useEffect(() => {
    if (!pending) return;

    const id = requestId.current;
    const { term, x, y, start } = pending;
    const outcome: { value: TermExplanation | null } = { value: null };

    const request = explainTerm({ term })
      .then((r) => {
        outcome.value = r;
        return r;
      })
      .catch(
        (): TermExplanation => ({ ok: false, error: 'Сервер не ответил' }),
      );

    const apply = (r: TermExplanation) => {
      if (requestId.current !== id) return;

      setCard(
        r.ok
          ? { term, x, y, loading: false, definition: r.definition }
          : { term, x, y, loading: false, error: r.error },
      );
    };

    let frame = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION);
      setProgress(p);

      if (p < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }

      setPending(null);

      if (outcome.value) {
        apply(outcome.value);
      } else {
        setCard({ term, x, y, loading: true });
        void request.then((r) => apply(r));
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pending]);

  const hasCard = card !== null;

  useEffect(() => {
    if (!hasCard) {
      setVisible(false);
      return;
    }

    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, [hasCard]);

  const definition = card?.definition ? capitalize(card.definition) : undefined;

  useEffect(() => {
    if (!definition) {
      setTyped(0);
      return;
    }

    setTyped(0);
    let frame = 0;
    let startedAt: number | null = null;
    const total = definition.length;

    const tick = (now: number) => {
      startedAt ??= now;
      const count = Math.min(
        total,
        Math.floor(((now - startedAt) / 1000) * TYPE_SPEED),
      );

      setTyped(count);

      if (count < total) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [definition]);

  const typing = definition !== undefined && typed < definition.length;

  return (
    <div ref={ref} onMouseUp={handleMouseUp}>
      {children}

      {mounted &&
        createPortal(
          <>
            {pending && (
              <div
                style={{ left: pending.x, top: pending.y - 36 }}
                className="pointer-events-none absolute z-50 -translate-x-1/2"
              >
                <svg width="28" height="28" viewBox="0 0 28 28">
                  <circle
                    cx="14"
                    cy="14"
                    r={R}
                    fill="none"
                    strokeWidth="3"
                    className="stroke-black/15 dark:stroke-white/20"
                  />
                  <circle
                    cx="14"
                    cy="14"
                    r={R}
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    strokeDashoffset={CIRC * (1 - progress)}
                    transform="rotate(-90 14 14)"
                    className="stroke-orange-500 dark:stroke-orange-400"
                  />
                </svg>
              </div>
            )}

            {card && (
              <div
                data-term-card
                style={{ left: card.x, top: card.y - 6 }}
                className={`absolute z-50 block w-72 max-w-[80vw] -translate-x-1/2 -translate-y-full rounded-lg border border-light-200 bg-white p-3 text-xs leading-5 font-normal whitespace-normal text-black shadow-lg transition-all duration-200 ease-out dark:border-dark-200 dark:bg-dark-200 dark:text-white ${
                  visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                }`}
              >
                <div className="mb-1 flex items-start justify-between gap-2">
                  <span className="font-medium">{card.term}</span>
                  <button
                    type="button"
                    onClick={closeCard}
                    aria-label="Закрыть"
                    className="text-xl leading-none text-orange-500 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300"
                  >
                    ×
                  </button>
                </div>

                {card.loading && 'Ищу определение…'}
                {card.error && (
                  <span className="text-red-600 dark:text-red-400">
                    {card.error}
                  </span>
                )}
                {definition && (
                  <>
                    {definition.slice(0, typed)}
                    {typing && (
                      <span className="ml-px inline-block animate-pulse text-orange-500 dark:text-orange-400">
                        ▍
                      </span>
                    )}
                  </>
                )}
                {definition && !typing && (
                  <div className="mt-2 flex justify-end">
                    <Link
                      href={studyHref(card.term)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeCard}
                      className="text-xs font-medium text-orange-500 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300"
                    >
                      Изучить
                    </Link>
                  </div>
                )}
              </div>
            )}
          </>,
          document.body,
        )}
    </div>
  );
};

export default TermSelectionArea;
