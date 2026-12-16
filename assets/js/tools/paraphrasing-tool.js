/** paraphrasing-tool: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "paraphrase",
  noun: "text",
  inputLabel: "Text to rewrite",
  placeholder: "Paste a sentence or paragraph",
  buttonLabel: "Rewrite",
  optionA: { label: "Style", choices: [["standard", "Natural"], ["formal", "Formal"], ["simple", "Simple"], ["shorter", "Shorter"]] },
  optionB: { label: "Versions", choices: [["one", "One version"], ["three", "Three versions"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => t.replace(/\s+/g, ' ').replace(/\bin order to\b/gi, 'to').replace(/\bdue to the fact that\b/gi, 'because').replace(/\bat this point in time\b/gi, 'now').replace(/\ba large number of\b/gi, 'many').trim()
});
