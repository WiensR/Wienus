import type { Config } from 'tailwindcss';

// Рампа светлоты сохранена, чтобы существующие классы light-*/dark-* автоматически
// получили новые оттенки после редизайна:
//   50 — фон страницы, 100 — поверхность, 200 — граница, 300 — усиленная граница,
//   raised — приподнятая поверхность (hover, активные элементы, скелетоны).
const themeDark = {
  50: '#0A1214',
  100: '#11191C',
  200: '#26363C',
  300: '#3A4E55',
  raised: '#1A2529',
  // всплывающие слои (поповеры, меню, дропдауны) — на ступень выше raised
  popover: '#1E2A2F',
  primary: '#0A1214',
  secondary: '#11191C',
};

const themeLight = {
  50: '#F5F8F9',
  100: '#FFFFFF',
  200: '#D0DDE1',
  300: '#B5C6CC',
  raised: '#EAF2F4',
  popover: '#FFFFFF',
  primary: '#F5F8F9',
  secondary: '#FFFFFF',
};

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/modules/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Шкала радиусов (дизайн-система): 4 — микро, 8 — контролы,
      // 12 — карточки, 16 — панели/диалоги/поповеры, full — пилюли.
      borderRadius: {
        sm: '4px',
        DEFAULT: '4px',
        md: '8px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
        '3xl': '16px',
      },
      // Тени только для всплывающих слоёв, размытие не шире 8px.
      boxShadow: {
        sm: '0 1px 2px 0 rgb(10 18 20 / 0.14)',
        DEFAULT: '0 2px 4px 0 rgb(10 18 20 / 0.18)',
        md: '0 4px 6px -1px rgb(10 18 20 / 0.22)',
        lg: '0 4px 8px -1px rgb(10 18 20 / 0.26)',
        xl: '0 6px 8px -2px rgb(10 18 20 / 0.30)',
        '2xl': '0 8px 8px -4px rgb(10 18 20 / 0.34)',
      },
      borderColor: () => ({
        light: themeLight,
        dark: themeDark,
      }),
      colors: () => ({
        dark: themeDark,
        light: themeLight,
        // Бирюзовый акцент: навигация, фокус, ссылки, основные действия.
        // DEFAULT/hover переключаются темой через CSS-переменные (см. globals.css):
        // в светлой теме это #006B5F (AA на белом), в тёмной — #14B8A6.
        brand: {
          DEFAULT: 'rgb(var(--brand) / <alpha-value>)',
          hover: 'rgb(var(--brand-hover) / <alpha-value>)',
          fg: 'rgb(var(--brand-fg) / <alpha-value>)',
          light: '#006B5F',
          lightHover: '#005048',
          tintDark: '#103535',
          onTintDark: '#5EEAD4',
          tintLight: '#E0F5F2',
          onTintLight: '#005048',
        },
        // Оранжевый акцент: точечно — due, бейджи, один CTA на экран.
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
          fg: 'rgb(var(--accent-fg) / <alpha-value>)',
          light: '#9D4300',
          tintDark: '#3B1D0A',
          onTintDark: '#FDBA74',
          tintLight: '#FFEDE6',
          onTintLight: '#783200',
        },
        // Семантика: опасность. fg — текст на заливке.
        danger: {
          DEFAULT: 'rgb(var(--danger) / <alpha-value>)',
          fg: 'rgb(var(--danger-fg) / <alpha-value>)',
        },
        // Текст интерфейса: три уровня из макета (primary / secondary / muted).
        // Переключаются темой, поэтому dark:text-white/* больше не нужен.
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          secondary: 'rgb(var(--ink-secondary) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
        },
      }),
      fontFamily: {
        sans: ['var(--font-inter)', 'Arial', 'sans-serif'],
        editorial: ['var(--font-playfair)', 'PP Editorial', 'Georgia', 'serif'],
        editorialBody: ['var(--font-lora)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@headlessui/tailwindcss')({ prefix: 'headless' }),
  ],
};
export default config;
