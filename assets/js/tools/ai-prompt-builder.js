/** Builds a structured prompt from a few answers and lists what is missing. Runs in the browser. */
import { formTool } from './shared/form-tool.js';

const FORMATS = { '': '', bullets: 'a bulleted list', steps: 'numbered steps', table: 'a table', email: 'a ready-to-send email', paragraphs: 'short paragraphs', code: 'code first, then a short explanation', json: 'valid JSON only, with no extra text' };

export const mount = formTool({
  fields: [
    { id: 'task', label: 'What should the AI do?', type: 'textarea', rows: 3, value: '', placeholder: 'Write 5 Instagram captions for our new lunch menu.' },
    { id: 'context', label: 'Background it needs', type: 'textarea', rows: 4, value: '', placeholder: 'We are a small Sri Lankan restaurant in Dubai Marina. Lunch is AED 29 and served 12 to 3.' },
    { id: 'reader', label: 'Who will read the answer?', type: 'text', value: '', placeholder: 'Office workers nearby' },
    { id: 'role', label: 'Role for the AI (optional)', type: 'text', value: '', placeholder: 'Restaurant marketer' },
    { id: 'format', label: 'Format', type: 'select', value: '', options: [['', 'No preference'], ['bullets', 'Bulleted list'], ['steps', 'Numbered steps'], ['table', 'Table'], ['email', 'Email'], ['paragraphs', 'Short paragraphs'], ['code', 'Code with explanation'], ['json', 'JSON only']] },
    { id: 'length', label: 'Length limit', type: 'text', value: '', placeholder: 'Under 20 words each' },
    { id: 'rules', label: 'Rules or things to avoid', type: 'textarea', rows: 3, value: '', placeholder: 'No hashtags. Do not mention delivery.' },
    { id: 'example', label: 'An example you like (optional)', type: 'textarea', rows: 3, value: '' },
    { id: 'unsure', label: 'When it is not sure', type: 'select', value: 'say', options: [['say', 'Tell me it is not sure'], ['ask', 'Ask me questions first'], ['', 'Add nothing']] },
  ],
  compute(v) {
    const t = {};
    Object.keys(v).forEach((k) => { t[k] = String(v[k] || '').trim(); });
    if (!t.task) return null;
    const parts = [];
    if (t.role) parts.push('Act as: ' + t.role);
    parts.push('Task:\n' + t.task);
    if (t.context) parts.push('Background:\n' + t.context);
    if (t.reader) parts.push('The answer is for: ' + t.reader);
    const out = [];
    if (FORMATS[t.format]) out.push('Give the answer as ' + FORMATS[t.format] + '.');
    if (t.length) out.push('Length: ' + t.length + '.');
    if (out.length) parts.push('Format:\n' + out.join('\n').replace(/\.\.$/gm, '.'));
    if (t.rules) parts.push('Rules:\n' + t.rules);
    if (t.example) parts.push('Example of the style I want (copy the style, not the content):\n"""\n' + t.example + '\n"""');
    if (t.unsure === 'say') parts.push('If you are not sure about a fact, say so instead of guessing.');
    if (t.unsure === 'ask') parts.push('Before you start, ask me any questions you need answered to do this well.');
    const text = parts.join('\n\n');
    const missing = [];
    if (!t.context) missing.push('background');
    if (!t.reader) missing.push('reader');
    if (!t.format) missing.push('format');
    if (!t.length) missing.push('length');
    return {
      text,
      rows: [['Still missing', missing.length ? missing.join(', ') : 'Nothing important', true], ['Words in the prompt', String(text.split(/\s+/).length)]],
      note: 'Missing parts are optional. Add them if the first answer is too general.',
    };
  },
  textLabel: 'Your prompt', textRows: 14, downloadName: 'prompt.txt',
  emptyText: 'Type the task above and your prompt appears here.',
});
