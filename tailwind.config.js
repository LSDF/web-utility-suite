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
        brand: {50:'rgb(var(--b-50, 238 244 255) / <alpha-value>)',100:'rgb(var(--b-100, 219 231 255) / <alpha-value>)',200:'rgb(var(--b-200, 184 208 255) / <alpha-value>)',300:'rgb(var(--b-300, 139 176 255) / <alpha-value>)',400:'rgb(var(--b-400, 92 140 245) / <alpha-value>)',500:'rgb(var(--b-500, 59 111 224) / <alpha-value>)',600:'rgb(var(--b-600, 44 86 201) / <alpha-value>)',700:'rgb(var(--b-700, 37 69 163) / <alpha-value>)',800:'rgb(var(--b-800, 31 58 134) / <alpha-value>)',900:'rgb(var(--b-900, 26 47 107) / <alpha-value>)'},
      },
      fontFamily: {
        sans: ['Inter','ui-sans-serif','system-ui','-apple-system','Segoe UI','Roboto','Helvetica Neue','Arial','sans-serif'],
        mono: ['ui-monospace','SFMono-Regular','Menlo','Consolas','monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
};
