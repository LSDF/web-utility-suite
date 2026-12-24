/** Build: npm ci && npm run build:css  ->  assets/css/app.css */
module.exports = {
  darkMode: 'class',
  content: [
    './*.php',
    './partials/**/*.php',
    './config/**/*.php',
    './assets/js/**/*.js',
    './commerce/**/*.php',
  ],
  theme: {
    extend: {
      colors: {
        brand: {50:'rgb(var(--b-50, 230 244 241) / <alpha-value>)',100:'rgb(var(--b-100, 203 232 227) / <alpha-value>)',200:'rgb(var(--b-200, 155 210 202) / <alpha-value>)',300:'rgb(var(--b-300, 98 181 171) / <alpha-value>)',400:'rgb(var(--b-400, 47 154 144) / <alpha-value>)',500:'rgb(var(--b-500, 18 128 122) / <alpha-value>)',600:'rgb(var(--b-600, 11 102 99) / <alpha-value>)',700:'rgb(var(--b-700, 10 82 80) / <alpha-value>)',800:'rgb(var(--b-800, 11 66 65) / <alpha-value>)',900:'rgb(var(--b-900, 12 53 53) / <alpha-value>)'},
        slate: {50:'rgb(244 247 246 / <alpha-value>)',100:'rgb(233 239 237 / <alpha-value>)',200:'rgb(213 223 220 / <alpha-value>)',300:'rgb(183 198 194 / <alpha-value>)',400:'rgb(134 153 149 / <alpha-value>)',500:'rgb(90 110 106 / <alpha-value>)',600:'rgb(67 86 82 / <alpha-value>)',700:'rgb(47 64 61 / <alpha-value>)',800:'rgb(28 44 42 / <alpha-value>)',900:'rgb(16 32 30 / <alpha-value>)',950:'rgb(10 23 22 / <alpha-value>)'},
      },
      fontFamily: {
        sans: ['Archivo','ui-sans-serif','system-ui','-apple-system','Segoe UI','Roboto','Helvetica Neue','Arial','sans-serif'],
        mono: ['ui-monospace','SFMono-Regular','Menlo','Consolas','monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
};
