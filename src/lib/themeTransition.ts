/**
 * Плавная смена темы.
 *
 * на время переключения на <html> вешается класс `theme-transition`,
 * который включает короткий transition для цветов/рамок/теней (см. globals.css).
 * Без него набор классов dark:/light- меняется мгновенно и «щёлкает».
 */
const TRANSITION_CLASS = 'theme-transition';
const DURATION = 260;

let timer: ReturnType<typeof setTimeout> | null = null;

export const withThemeTransition = (apply: () => void) => {
  if (typeof document === 'undefined') {
    apply();
    return;
  }

  const root = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    apply();
    return;
  }

  if (timer) clearTimeout(timer);

  root.classList.add(TRANSITION_CLASS);
  // следующий кадр — чтобы transition гарантированно применился до смены классов
  requestAnimationFrame(() => {
    apply();
    timer = setTimeout(() => {
      root.classList.remove(TRANSITION_CLASS);
      timer = null;
    }, DURATION);
  });
};
