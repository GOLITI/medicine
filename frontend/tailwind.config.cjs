/**
 * tailwind.config.cjs
 * Configure Tailwind + daisyUI. daisyUI must be registered as a Tailwind plugin
 * so utility classes like `bg-primary-focus` exist.
 */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {}
  },
  plugins: [
    require('daisyui')
  ],
  daisyui: {
    themes: [
      {
        medical: {
          'primary': '#0ea5e9',
          'primary-focus': '#0369a1',
          'primary-content': '#ffffff',

          'secondary': '#22c55e',
          'accent': '#f59e0b',
          'neutral': '#6b7280',
          'base-100': '#ffffff',
          'base-200': '#f8fafc',
          'base-300': '#e2e8f0'
        }
      }
    ],
    darkTheme: 'dark'
  }
};
