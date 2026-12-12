/**
 * assets/js/tools/lorem-ipsum-generator.js
 * Placeholder text by paragraphs, sentences or words. Offline.
 */
import { h, btn, select, checkbox, copy, outputBox } from '../core/dom.js';

const WORDS = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum ' +
  'curabitur pretium tincidunt lacus nulla gravida orci a odio nullam varius turpis et commodo pharetra est eros bibendum elit nec luctus magna felis sollicitudin mauris integer in mauris eu nibh euismod gravida duis ac tellus et risus vulputate vehicula donec lobortis risus a elit etiam tempor ut ullamcorper ligula eu tempor congue eros est euismod turpis id tincidunt sapien risus a quam maecenas fermentum consequat mi donec fermentum pellentesque malesuada nulla a mi duis sapien sem aliquet nec commodo eget consequat quis neque aliquam faucibus elit ut dictum aliquet felis nisl adipiscing sapien sed malesuada diam lacus eget erat cras mollis scelerisque nunc nullam arcu aliquam consequat curabitur augue lorem dapibus quis laoreet et pretium ac nisi aenean magna nisl mollis quis molestie eu feugiat in orci in hac habitasse platea dictumst').split(' ');
const CLASSIC = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const rand = (n) => Math.floor(Math.random() * n);
const word = () => WORDS[rand(WORDS.length)];
function sentence() {
  const n = 7 + rand(10);
  const w = Array.from({ length: n }, word);
  if (n > 9) w[3 + rand(n - 6)] += ',';
  const s = w.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1) + '.';
}
const paragraph = () => Array.from({ length: 4 + rand(4) }, sentence).join(' ');

export function mount(root) {
  const count = h('input', { class: 'field', type: 'number', min: 1, max: 500, value: 3, id: 'lorem-count', inputmode: 'numeric' });
  const unit = select({ 'aria-label': 'Unit' }, [['p', 'Paragraphs'], ['s', 'Sentences'], ['w', 'Words']]);
  const classic = checkbox('lorem-classic', 'Start with "Lorem ipsum dolor sit amet"', true);
  const html = checkbox('lorem-html', 'Wrap paragraphs in <p> tags', false);
  const out = outputBox('Generated text', { rows: 12 });
  const stats = h('p', { class: 'hint mt-1' });

  function generate() {
    const n = Math.min(500, Math.max(1, parseInt(count.value, 10) || 1));
    let parts;
    if (unit.value === 'w') {
      const w = Array.from({ length: n }, word);
      if (classic.input.checked) CLASSIC.replace(/[.,]/g, '').toLowerCase().split(' ').slice(0, n).forEach((x, i) => { w[i] = x; });
      const s = w.join(' ');
      parts = [s.charAt(0).toUpperCase() + s.slice(1) + '.'];
    } else if (unit.value === 's') {
      const s = Array.from({ length: n }, sentence);
      if (classic.input.checked) s[0] = CLASSIC;
      parts = [s.join(' ')];
    } else {
      parts = Array.from({ length: n }, paragraph);
      if (classic.input.checked) parts[0] = CLASSIC + ' ' + parts[0];
    }
    out.output.value = html.input.checked ? parts.map((p) => '<p>' + p + '</p>').join('\n') : parts.join('\n\n');
    const plain = parts.join(' ');
    stats.textContent = plain.split(/\s+/).filter(Boolean).length + ' words · ' + plain.length + ' characters';
  }

  [count].forEach((i) => i.addEventListener('input', generate));
  [unit].forEach((i) => i.addEventListener('change', generate));
  [classic, html].forEach((c) => c.input.addEventListener('change', generate));

  root.append(
    h('div', { class: 'grid gap-4 sm:grid-cols-[8rem_10rem_1fr] sm:items-end' },
      h('div', {}, h('label', { class: 'label', for: 'lorem-count', text: 'How many' }), count),
      h('div', {}, h('span', { class: 'label', text: 'Of' }), unit),
      h('div', { class: 'flex flex-col gap-2' }, classic, html)),
    h('div', { class: 'mt-4 flex flex-wrap gap-2' }, btn('Generate new text', { onclick: generate }),
      h('button', { type: 'button', class: 'btn btn-ghost', text: 'Copy', onclick: () => copy(out.output.value) })),
    h('div', { class: 'mt-4' }, out, stats)
  );
  generate();
  return () => {};
}
