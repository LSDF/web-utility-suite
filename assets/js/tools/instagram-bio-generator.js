/** instagram-bio-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "instagram-bio",
  noun: "description",
  inputLabel: "Who are you or what is your business?",
  placeholder: "Example: Home bakery in Sharjah, custom birthday cakes, order on WhatsApp, delivery across UAE",
  buttonLabel: "Write bios",
  optionA: { label: "Tone", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  optionB: { label: "Account type", choices: [["business", "Business"], ["personal", "Personal"], ["creator", "Creator"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const s = t.split(/[,.\n]/).map((x) => x.trim()).filter(Boolean);
  const a = s[0] || 'Your business', b = s[1] || '', c = s[2] || '';
  return ['1. ' + a + '\n' + b + '\n👇 ' + (c || 'Order now'), '2. ' + a + ' | ' + b + '\n📍 UAE\nDM to order', '3. ' + a + '. ' + (b ? b + '. ' : '') + 'Tap the link below ⬇️'].join('\n\n') + '\n\nKeep each bio under 150 characters.';}
});
