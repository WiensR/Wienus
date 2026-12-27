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
  primary: '#0A1214',
  secondary: '#11191C',
};

const themeLight = {
  50: '#F5F8F9',
  100: '#FFFFFF',
  200: '#D0DDE1',
  300: '#B5C6CC',
  raised: '#EAF2F4',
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
      borderColor: () => ({
        light: themeLight,
        dark: themeDark,
      }),
      colors: () => ({
        dark: themeDark,
        light: themeLight,
        // Бирюзовый акцент: навигация, фокус, ссылки, основные действия.
        brand: {
          DEFAULT: '#14B8A6',
          hover: '#2DD4BF',
          light: '#006B5F',
          lightHover: '#005048',
          tintDark: '#103535',
          onTintDark: '#5EEAD4',
          tintLight: '#E0F5F2',
          onTintLight: '#005048',
        },
        // Оранжевый акцент: точечно — due, бейджи, один CTA на экран.
        accent: {
          DEFAULT: '#F97316',
          light: '#9D4300',
          tintDark: '#3B1D0A',
          onTintDark: '#FDBA74',
          tintLight: '#FFEDE6',
          onTintLight: '#783200',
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
