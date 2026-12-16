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
        brand: { 50:'#eef4ff',100:'#dbe7ff',200:'#b8d0ff',300:'#8bb0ff',400:'#5c8cf5',
                 500:'#3b6fe0',600:'#2c56c9',700:'#2545a3',800:'#1f3a86',900:'#1a2f6b' },
      },
      fontFamily: {
        sans: ['Inter','ui-sans-serif','system-ui','-apple-system','Segoe UI','Roboto','Helvetica Neue','Arial','sans-serif'],
        mono: ['ui-monospace','SFMono-Regular','Menlo','Consolas','monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
};
