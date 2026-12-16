/** ad-copy-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "ad-copy",
  noun: "offer details",
  inputLabel: "What are you advertising?",
  placeholder: "Example: 30% off all perfumes this weekend, free delivery in Dubai, shop online",
  buttonLabel: "Write ad copy",
  optionA: { label: "Ad platform", choices: [["meta", "Meta (Facebook / Instagram)"], ["google", "Google Search"], ["tiktok", "TikTok"], ["linkedin", "LinkedIn"]] },
  optionB: { label: "Tone", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const o = t.trim(); return 'Headlines:\n1. ' + o.slice(0, 38) + '\n2. Limited time offer\n3. Shop now\n\nPrimary text:\n1. ' + o + ' Do not miss it.\n2. ' + o + ' Tap to shop.';}
});
