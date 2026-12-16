/** youtube-title-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "youtube-titles",
  noun: "video description",
  inputLabel: "What is your video about?",
  placeholder: "Example: I tested 5 cheap shawarma places in Deira to find the best one under 10 AED",
  buttonLabel: "Write titles",
  optionA: { label: "Tone", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  optionB: { label: "Format", choices: [["long", "Normal video"], ["shorts", "Shorts"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const x = t.trim().replace(/\.$/, ''); return ['How I ' + x, x + ' (Honest Review)', 'I Tried ' + x + ' So You Don\'t Have To', 'Is It Worth It? ' + x, x + ': What Nobody Tells You'].map((v, i) => (i + 1) + '. ' + v).join('\n');}
});
