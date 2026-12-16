/** blog-outline-generator: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "blog-outline",
  noun: "topic",
  inputLabel: "Blog topic or keyword",
  placeholder: "Example: how to start a home bakery business in the UAE",
  buttonLabel: "Create outline",
  optionA: { label: "Audience", choices: [["beginner", "Beginners"], ["expert", "Experienced readers"]] },
  optionB: { label: "Depth", choices: [["short", "Short"], ["medium", "Medium"], ["long", "Detailed"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => { const x = t.trim(); return '# ' + x + '\n\n## What is it and why it matters\n## What you need before you start\n## Step by step\n## Costs and time\n## Common mistakes\n## Tips from experience\n## FAQ\n- \n## Conclusion';}
});
