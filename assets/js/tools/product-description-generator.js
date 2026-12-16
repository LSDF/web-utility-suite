/** product-description-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "product-description",
  noun: "product details",
  inputLabel: "Describe your product",
  placeholder: "Example: Handmade oud scented candle, 200g soy wax, 45 hours burn time, gift box, made in Dubai",
  buttonLabel: "Write description",
  optionA: { label: "Tone", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  optionB: { label: "Length", choices: [["short", "Short"], ["medium", "Medium"], ["long", "Detailed"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const parts = t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean); return '## ' + (parts[0] || 'Your product') + '\n\n' + (parts[0] || 'This product') + ' is made for people who care about quality.\n\n' + parts.slice(1).map((p) => '- ' + p).join('\n') + '\n\nOrder today.';}
});
