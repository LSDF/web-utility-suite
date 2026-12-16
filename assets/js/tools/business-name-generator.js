/** business-name-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "business-names",
  noun: "business description",
  inputLabel: "Describe your business",
  placeholder: "Example: online store selling modest abayas for young women in the UAE",
  buttonLabel: "Suggest names",
  optionA: { label: "Style", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  optionB: { label: "Length", choices: [["any", "Any length"], ["short", "Short names"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const w = t.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter((x) => x.length > 3); const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1); const out = []; w.slice(0, 5).forEach((x) => { out.push(cap(x) + ' House', cap(x) + 'ly', 'The ' + cap(x) + ' Co.', cap(x.slice(0, 4)) + 'ora'); }); return out.slice(0, 15).map((x, i) => (i + 1) + '. ' + x).join('\n') + '\n\nCheck trade name and domain availability before you decide.';}
});
