/**
 * assets/js/tools/restaurant-caption-generator.js
 * AI captions for restaurants, cafes and food brands. Uses the shared AI proxy
 * (task "restaurant-captions") and falls back to built-in templates when the
 * provider is unavailable. Below the results it promotes the Restaurant
 * Social Media Kit on Gumroad.
 */
import { aiTool } from './shared/ai-tool.js';
import { h } from '../core/dom.js';

const KIT_URL = 'https://3548338950063.gumroad.com/l/oygbyc?ref=tool';

const TEMPLATES = [
  'Meet the dish everyone keeps ordering: {item}. Made fresh every day. Have you tried it yet?',
  'Turn the sound on for this one. {item}, straight from our kitchen to your table.',
  'This or that? {item} or our chef\'s special. Comment your pick below.',
  'Some days just need comfort food. {item} is the answer. Come see us today.',
  'Your weekend called. It wants {item}. Tag the friend you\'re bringing.'
];

const HASHTAGS = '#foodie #foodstagram #instafood #eatlocal #restaurant #yummy #foodlover #supportlocal #[City]food #[City]eats';

/* Built-in fallback: fills proven templates with the first line of the input. */
function localCaptions(text) {
  const item = (text.split(/\n|\.|,/)[0] || 'our special').trim().slice(0, 80) || 'our special';
  return TEMPLATES.map((t, i) => (i + 1) + '. ' + t.replace('{item}', item)).join('\n\n')
    + '\n\nHashtags: ' + HASHTAGS;
}

function kitBox() {
  return h('div', { class: 'card mt-4 border-2', style: 'border-color:#E8553D' },
    h('p', { class: 'text-xs font-semibold uppercase tracking-wide', style: 'color:#E8553D', text: 'Need a whole month of posts?' }),
    h('h3', { class: 'mt-1 text-lg font-bold', text: 'The Restaurant Social Media Kit' }),
    h('p', { class: 'mt-1 text-sm', text: 'These 5 captions are a start. The kit gives you 120 ready-made captions, a 30-day posting calendar with shot ideas, and 30 AI prompts for reviews, Reels, promos and menus. Made by a social media manager who runs restaurant pages.' }),
    h('div', { class: 'mt-3 flex flex-wrap items-center gap-3' },
      h('a', { class: 'btn btn-primary', href: KIT_URL, target: '_blank', rel: 'noopener', text: 'Get the kit for $19' }),
      h('span', { class: 'hint', text: 'PDF + editable spreadsheet, instant download' })
    )
  );
}

export const mount = aiTool({
  local: localCaptions,
  localNote: 'Built-in caption templates, filled in your browser. Nothing was sent anywhere.',
  task: 'restaurant-captions',
  noun: 'details about your restaurant and dish',
  inputLabel: 'Your restaurant and what to post about',
  placeholder: 'Example: Spicy chicken shawarma wrap at Zaatar House, a Lebanese restaurant in JLT, Dubai. 20% off every Tuesday.',
  buttonLabel: 'Write 5 captions',
  optionA: {
    label: 'Tone',
    choices: [['friendly', 'Friendly'], ['premium', 'Premium'], ['funny', 'Funny'], ['hype', 'Hype / Gen Z']]
  },
  optionB: {
    label: 'Platform',
    choices: [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['google', 'Google Business Profile']]
  },
  after: kitBox
});
