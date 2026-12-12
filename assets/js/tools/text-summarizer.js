/**
 * assets/js/tools/text-summarizer.js
 */
import { aiTool } from './shared/ai-tool.js';
import { summarize } from './shared/local-ai.js';

export const mount = aiTool({
  local: summarize,
  localNote: 'Built-in summary: the most important sentences, picked in your browser. Nothing was sent anywhere.',
  task: 'summarize',
  noun: 'text',
  inputLabel: 'Text to summarize',
  placeholder: 'Paste an article, report, transcript or set of meeting notes...',
  buttonLabel: 'Summarize',
  optionA: {
    label: 'Output style',
    choices: [
      ['bullets', 'Bullet key points'],
      ['paragraph', 'Short paragraph'],
      ['tldr', 'One line TL;DR'],
      ['executive', 'Executive summary'],
      ['eli5', 'Explain simply']
    ]
  },
  optionB: {
    label: 'Length',
    choices: [['short', 'Short'], ['medium', 'Medium'], ['detailed', 'Detailed']]
  }
});
