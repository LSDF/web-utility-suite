/** grammar-checker: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "grammar",
  noun: "text",
  inputLabel: "Text to check",
  placeholder: "Paste your email, post or paragraph",
  buttonLabel: "Check grammar",
  optionA: { label: "Spelling", choices: [["us", "American English"], ["uk", "British English"]] },
  optionB: { label: "Level", choices: [["light", "Fix mistakes only"], ["polish", "Fix and polish"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => t.replace(/[ \t]+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/([,.!?;:])(?=[A-Za-z])/g, '$1 ').replace(/\bi\b/g, 'I').replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()).trim()
});
