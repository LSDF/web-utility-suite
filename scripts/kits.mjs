/**
 * scripts/kits.mjs - pages and checks for the tool kits (assets/js/tools/kit-*.js).
 *   node scripts/kits.mjs          check that every kit tool works and has a page (runs before each deploy)
 *   node scripts/kits.mjs --write  rebuild config/tools-kits.php from the kits
 * Each tool is described once, in its kit. Change the text or maths there, then run --write.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const rq = createRequire(import.meta.url), root = new URL('..', import.meta.url);
globalThis.jsyaml = rq('../assets/vendor/js-yaml.min.js');
globalThis.beautifier = rq('../assets/vendor/beautifier.min.js');
const KITS = ['kit-units', 'kit-finance', 'kit-calc', 'kit-text', 'kit-study', 'kit-time', 'kit-media', 'kit-image', 'kit-make'];
const { run, fmt } = await import(new URL('assets/js/tools/shared/kit.js', root));
const FILE = new URL('config/tools-kits.php', root), errors = [], pages = [];
const PRIVATE = ['Is what I type sent anywhere?', 'No. This tool runs inside your browser, so nothing you type leaves your device.'];
const FILES = ['Are my files uploaded?', 'No. The work happens on your own device, inside the browser. Nothing is sent to Shehanly or anyone else.'];
const bare = (s) => s.replace(/ \(.*\)/, '');

function unit(d) {
  const a = bare(d.a[1]), b = bare(d.b[1]), ex = d.temp ? [37, 100] : d.food ? (d.a[0] === 'cups' ? [1, 2] : [100, 250]) : d.group === 'Fuel economy' ? [10, 30] : [10, 100];
  const say = (x) => `${fmt(x)} ${a} is ${fmt(d.to(x))} ${b.replace(/ of .*/, '')}.`;
  return {
    title: `${d.nav} Converter - Formula and Table | Shehanly`, h1: d.nav + ' converter',
    description: `Convert ${a} to ${b} as you type, in both directions, with the formula and a quick table. Often needed for ${d.where}.`,
    intro: `Type a number in either box and the other one changes at once. ${say(ex[0])} People mostly need this for ${d.where}.`,
    keywords: `${d.nav.toLowerCase()}, ${a} to ${b}, ${d.a[2]} to ${d.b[2]}, ${d.slug.replace(/-/g, ' ')}`,
    faq: [[`How do I convert ${a} to ${b}?`, `${d.rule[0].toUpperCase() + d.rule.slice(1)}. For example, ${say(ex[0])}`], [`What is ${fmt(ex[1])} ${a} in ${b}?`, say(ex[1])]],
  };
}
function page(d) {
  if (d.kind === 'unit') return unit(d);
  const file = ['media', 'image', 'effect'].includes(d.kind), what = d.about;
  const how = d.how && d.kind === 'calc' ? [[`How does the ${d.nav} work?`, d.how]] : d.how ? [['Good to know', d.how]] : d.sample && typeof d.sample === 'string' ? [['Can I see an example first?', 'Yes. Press "Try an example" above the input box to fill it in and see the result.']] : [['Do I need an account?', 'No. Open the page and use it, as often as you like.']];
  const tail = file ? ' Free, no upload, no watermark.' : ' Free, no sign-up.';
  return { title: d.nav.length < 42 ? d.nav + ' - Free Online | Shehanly' : d.nav + ' | Shehanly', h1: d.nav, description: what + tail, intro: what, keywords: `${d.nav.toLowerCase()}, ${a} to ${b}, ${d.slug.replace(/-/g, ' ')}, free online`, faq: [...how, file ? FILES : PRIVATE] };
}

const seen = new Set();
for (const k of KITS) {
  const m = await import(new URL('assets/js/tools/' + k + '.js', root));
  for (const d of m.defs) {
    if (seen.has(d.slug)) errors.push(d.slug + ': made twice'); seen.add(d.slug);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) errors.push(d.slug + ': bad address');
    if (typeof m.tools[d.slug] !== 'function') errors.push(d.slug + ': has no tool');
    if (!d.category) errors.push(d.slug + ': has no category');
    try {
      if (d.kind === 'calc') {
        const r = run(d, Object.fromEntries(d.fields.map((f) => [f.id, f.type === 'number' ? parseFloat(f.value) : f.value])));
        if (!r || !r.rows.length || r.rows.some((x) => /NaN|undefined|Infinity|—/.test(x[1])) || /NaN|undefined/.test(r.text || '')) errors.push(d.slug + ': no answer for its own example');
      } else if (d.kind === 'text') {
        const o = d.fn(d.sample, Object.fromEntries(d.opts.map((f) => [f.id, f.value]))), t = typeof o === 'string' ? o : o.text;
        if (!t || /undefined|NaN/.test(t)) errors.push(d.slug + ': no answer for its own example');
      } else if (d.kind === 'unit') {
        for (const x of [1, 12.5, 300]) if (Math.abs(d.back(d.to(x)) - x) > 1e-6 * x) errors.push(d.slug + ': does not convert back');
      }
    } catch (e) { errors.push(d.slug + ': ' + e.message); }
    pages.push({ slug: d.slug, category: d.category, nav: d.nav, ...page(d), updated: '2026-12-23', module: k, kit: true });
  }
}
const q = (v) => (Array.isArray(v) ? '[' + v.map(q).join(', ') + ']' : v === true ? 'true' : "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'");
const php = '<?php\n/** Made by scripts/kits.mjs from assets/js/tools/kit-*.js. Do not edit by hand: change the kit, then run "node scripts/kits.mjs --write". */\nreturn [\n' + pages.map((p) => '    ' + q(p.slug) + ' => [' + Object.entries(p).map(([k, v]) => q(k) + ' => ' + q(v)).join(', ') + '],\n').join('') + '];\n';
if (process.argv.includes('--write')) { if (!errors.length) writeFileSync(FILE, php); } else if (readFileSync(FILE, 'utf8') !== php) errors.push('config/tools-kits.php is out of date: run "node scripts/kits.mjs --write"');
if (errors.length) { console.error('Problems:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('OK: ' + pages.length + ' kit tools work and have a page');
process.exit(0);
