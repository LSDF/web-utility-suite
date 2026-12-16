/** hashtag-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "hashtags",
  noun: "topic",
  inputLabel: "What is your post about?",
  placeholder: "Example: new matcha latte at our cafe in Al Barsha, Dubai",
  buttonLabel: "Generate hashtags",
  optionA: { label: "Platform", choices: [["instagram", "Instagram"], ["tiktok", "TikTok"], ["linkedin", "LinkedIn"], ["facebook", "Facebook"], ["x", "X (Twitter)"], ["youtube", "YouTube"]] },
  optionB: { label: "Language", choices: [["mixed", "English"], ["arabic", "English + some Arabic"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const w = t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((x) => x.length > 3).slice(0, 8);
  const base = w.map((x) => '#' + x); const combos = w.slice(0, 4).map((x, i) => '#' + x + (w[i + 1] || 'life'));
  return 'Based on your words:\n' + base.concat(combos).join(' ') + '\n\nPopular general tags to mix in:\n#instagood #photooftheday #explorepage #smallbusiness #supportlocal #dubai #uae #mydubai';}
});
