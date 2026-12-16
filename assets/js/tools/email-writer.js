/** email-writer: AI tool on the shared /api/ai.php proxy, with an in-browser fallback. */
import { aiTool } from './shared/ai-tool.js';

export const mount = aiTool({
  task: "email-writer",
  noun: "email request",
  inputLabel: "What should the email say?",
  placeholder: "Example: Ask a client politely to pay invoice INV-014, which is 10 days overdue, and offer a call if there is a problem",
  buttonLabel: "Write email",
  optionA: { label: "Tone", choices: [["friendly", "Friendly"], ["professional", "Professional"], ["bold", "Bold"], ["funny", "Funny"], ["luxury", "Premium"]] },
  optionB: { label: "Length", choices: [["short", "Short"], ["medium", "Medium"], ["long", "Detailed"]] },
  localNote: 'A simple built-in version ran in your browser because the AI service is unavailable right now. Try again later for full results.',
  local: (t) => 'Subject: [Subject]\n\nHi [Name],\n\nI hope you are well. ' + t.trim() + '\n\nPlease let me know if you have any questions.\n\nBest regards,\n[Your name]'
});
