/**
 * assets/js/tools/shared/ai.js
 * Shared UI for the AI tools. Requests go to /api/ai.php, the only component
 * that knows the provider URL, the model and the key. When the proxy has no
 * key or the provider is down, the tool falls back to config.local(), a
 * built-in version that runs in the browser (shared/local-ai.js), so the
 * tool always gives an answer.
 */
import { h, area, btn, ghost, row, select, copy, download, alertBox } from '../../core/dom.js';
import { api } from '../../core/api.js';

const MAX_CHARS = 12000;

export function aiTool(config) {
  return function mount(root) {
    const input   = area({ rows: 12, placeholder: config.placeholder });
    const output  = h('div', { class: 'card mt-4 hidden whitespace-pre-wrap text-sm leading-relaxed' });
    const errors  = h('div', { class: 'mt-3' });
    const counter = h('p', { class: 'hint mt-1' });

    const optionA = select({}, config.optionA.choices);
    const optionB = select({}, config.optionB.choices);

    let controller = null;

    function updateCount() {
      const len = input.value.length;
      counter.textContent = len + ' / ' + MAX_CHARS + ' characters';
      counter.style.color = len > MAX_CHARS ? '#dc2626' : '';
    }

    async function run() {
      errors.textContent = '';
      const text = input.value.trim();
      if (!text) { errors.appendChild(alertBox('error', 'Please paste some ' + config.noun + ' first.')); return; }
      if (text.length > MAX_CHARS) { errors.appendChild(alertBox('error', 'Input is too long. Trim it to ' + MAX_CHARS + ' characters.')); return; }

      if (controller) controller.abort();
      controller = new AbortController();

      runBtn.disabled = true;
      output.classList.remove('hidden');
      output.textContent = '';
      output.appendChild(h('p', { class: 'flex items-center gap-2 text-slate-500' }, h('span', { class: 'spinner' }), 'Thinking...'));

      try {
        const data = await api('ai.php', {
          json: {
            task: config.task,
            input: text,
            optionA: optionA.value,
            optionB: optionB.value
          },
          signal: controller.signal
        });

        output.textContent = data.output || '(empty response)';
        modeNote.textContent = 'Written by AI. Check important details against the original.';
        actions.classList.remove('hidden');
      } catch (err) {
        if (err.name === 'AbortError') { output.classList.add('hidden'); return; }
        const serverDown = !err.status || err.status === 503 || err.status >= 500 || err.status === 429;
        if (config.local && serverDown) {
          output.textContent = config.local(text, optionA.value, optionB.value);
          modeNote.textContent = config.localNote;
          actions.classList.remove('hidden');
        } else {
          output.classList.add('hidden');
          errors.appendChild(alertBox('error', err.message));
        }
      } finally {
        runBtn.disabled = false;
      }
    }

    const runBtn = btn(config.buttonLabel, { onclick: run });

    const actions = row(
      ghost('Copy result', { onclick: () => copy(output.textContent) }),
      ghost('Download .md', { onclick: () => download(config.task + '.md', output.textContent, 'text/markdown') })
    );
    const modeNote = h('p', { class: 'hint w-full' });
    actions.appendChild(modeNote);
    actions.classList.add('hidden', 'mt-3');

    input.addEventListener('input', updateCount);

    root.append(
      h('div', {}, h('span', { class: 'label', text: config.inputLabel }), input, counter),
      h('div', { class: 'mt-4 grid gap-3 sm:grid-cols-2' },
        h('div', {}, h('span', { class: 'label', text: config.optionA.label }), optionA),
        h('div', {}, h('span', { class: 'label', text: config.optionB.label }), optionB)
      ),
      row(runBtn, ghost('Clear', {
        onclick: () => { input.value = ''; output.classList.add('hidden'); actions.classList.add('hidden'); errors.textContent = ''; updateCount(); }
      })),
      errors,
      output,
      actions,
      ...(config.after ? [config.after()] : []),
      h('div', { class: 'mt-4' }, alertBox('info',
        'Your text is sent only to this site\'s own server, which adds the AI key there: no key is ever in your browser. If the AI service is unavailable, a built-in version runs in your browser instead, so you still get a result.'))
    );

    updateCount();
    return () => { if (controller) controller.abort(); };
  };
}
