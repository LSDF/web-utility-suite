/** Character counter with the limits of each social platform. */
import { textTool } from './shared/text-tool.js';
const LIMITS = [['X (Twitter) post', 280], ['Instagram caption', 2200], ['Instagram bio', 150], ['TikTok caption', 4000], ['Facebook post (shown before "See more")', 125], ['LinkedIn post', 3000], ['LinkedIn headline', 220], ['YouTube title', 100], ['YouTube description', 5000], ['Google Business post', 1500], ['Meta ad primary text (before cut-off)', 125], ['SMS (one message)', 160]];
const count = (s) => Array.from(new Intl.Segmenter ? new Intl.Segmenter().segment(s) : s).length;
export const mount = textTool({
  inputLabel: 'Your post', placeholder: 'Paste or type your caption here...', outputLabel: 'Platform limits', rows: 12,
  transform(text) {
    const n = count(text);
    const lines = LIMITS.map(([name, lim]) => (n <= lim ? '✓ ' : '✗ ') + name + ': ' + n + ' / ' + lim + (n > lim ? '  (' + (n - lim) + ' over)' : '  (' + (lim - n) + ' left)'));
    const tags = (text.match(/#[\p{L}\p{N}_]+/gu) || []).length;
    const words = (text.trim().match(/\S+/g) || []).length;
    return { text: lines.join('\n'), stats: [['Characters', n], ['Words', words], ['Hashtags', tags], ['Lines', text.split('\n').length]] };
  },
  footer: 'Emojis are counted as one character each, the way most apps show them. X counts some emojis and links differently.',
});
