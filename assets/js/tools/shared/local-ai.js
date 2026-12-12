/**
 * assets/js/tools/shared/local-ai.js
 * Built-in, in-browser versions of the two AI tools, used when the AI proxy
 * (api/ai.php) has no key or is unavailable. No network, no model:
 *   summarize()   extractive summary - picks the most informative sentences
 *   explainCode() structural walkthrough - language, parts, flow, risks
 */

const STOP = new Set(('a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours also may might must shall one two new like get got make made use used using many much well even still yet however therefore thus said says').split(' '));

function sentences(text) {
  const clean = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ');
  const out = [];
  clean.split(/\n{2,}/).forEach((para, pi) => {
    const parts = para.replace(/\n/g, ' ').match(/[^.!?]+(?:[.!?]+["'”’)\]]*|$)/g) || [];
    let buf = '';
    parts.forEach((p) => {
      buf += p;
      // do not split after common abbreviations and initials
      if (/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e|Inc|Ltd|Co|No|Fig|U\.S|U\.K|U\.A\.E)\.$/i.test(buf.trim()) || /\b[A-Z]\.$/.test(buf.trim())) return;
      const s = buf.trim();
      if (s.length > 2) out.push({ text: s, para: pi, first: !out.some((x) => x.para === pi) });
      buf = '';
    });
    if (buf.trim().length > 2) out.push({ text: buf.trim(), para: pi, first: !out.some((x) => x.para === pi) });
  });
  return out;
}

const words = (s) => (s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).filter((w) => w.length > 2 && !STOP.has(w));

export function summarize(text, style, length) {
  const sents = sentences(text);
  if (!sents.length) return 'Nothing to summarize.';
  const tf = new Map();
  sents.forEach((s) => { s.words = words(s.text); s.words.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); });
  const maxTf = Math.max(1, ...tf.values());
  sents.forEach((s, i) => {
    const uniq = new Set(s.words);
    let score = 0;
    uniq.forEach((w) => { score += tf.get(w) / maxTf; });
    score /= Math.sqrt(Math.max(4, s.words.length));
    if (i === 0) score *= 1.35; else if (s.first) score *= 1.15;
    if (/\d/.test(s.text)) score *= 1.1;               // facts and figures
    if (s.text.length < 30) score *= 0.6;               // fragments, headings
    if (s.text.length > 400) score *= 0.75;
    s.score = score;
    s.index = i;
  });
  const want = { short: 3, medium: 5, detailed: 8 }[length] || 4;
  const n = style === 'tldr' ? 1 : Math.max(1, Math.min(want, Math.ceil(sents.length * 0.45)));
  const picked = [];
  sents.slice().sort((a, b) => b.score - a.score).forEach((s) => {
    if (picked.length >= n) return;
    // skip near duplicates of a sentence already picked
    const dup = picked.some((p) => {
      const a = new Set(p.words), common = s.words.filter((w) => a.has(w)).length;
      return common / Math.max(1, Math.min(a.size, s.words.length)) > 0.7;
    });
    if (!dup) picked.push(s);
  });
  picked.sort((a, b) => a.index - b.index);
  const keywords = [...tf.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w]) => w);
  const lines = picked.map((s) => s.text);

  switch (style) {
    case 'tldr': return 'TL;DR: ' + lines[0];
    case 'paragraph': return lines.join(' ');
    case 'executive':
      return 'Executive summary\n\n' + lines.slice(0, 2).join(' ') +
        (lines.length > 2 ? '\n\nKey points\n' + lines.slice(2).map((l) => '- ' + l).join('\n') : '') +
        '\n\nMain topics: ' + keywords.join(', ');
    case 'eli5':
      return 'In short: ' + lines[0] + (lines.length > 1 ? '\n\nThe main ideas:\n' + lines.slice(1).map((l) => '- ' + l).join('\n') : '');
    default:
      return lines.map((l) => '- ' + l).join('\n') + '\n\nMain topics: ' + keywords.join(', ');
  }
}

/* --------------------------------------------------------------- code */

const LANGS = [
  ['php', 'PHP', /<\?php|\$[a-z_]\w*\s*=|->\w+\(|\becho\b|function\s+\w+\s*\(\s*\$/i],
  ['python', 'Python', /^\s*(def|class)\s+\w+.*:\s*$|^\s*(import|from)\s+[\w.]+|\bself\b|\bprint\(|^\s*elif\b/m],
  ['go', 'Go', /\bpackage\s+\w+|\bfunc\s+(\(\w+ \*?\w+\)\s*)?\w+\(|:=/],
  ['rust', 'Rust', /\bfn\s+\w+|\blet\s+mut\b|\bimpl\b|::new\(|println!\(/],
  ['java', 'Java', /\bpublic\s+(static\s+)?(class|void|int|String)\b|System\.out\.|@Override/],
  ['csharp', 'C#', /\busing\s+System|\bnamespace\s+\w+|Console\.Write|\bpublic\s+async\s+Task\b|\bvar\s+\w+\s*=\s*new\b/],
  ['cpp', 'C / C++', /#include\s*<|std::|\bint\s+main\s*\(|printf\(|cout\s*<</],
  ['sql', 'SQL', /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH)\b[\s\S]*\b(FROM|INTO|TABLE|SET|AS)\b/im],
  ['bash', 'Bash / Shell', /^#!.*\b(ba)?sh\b|^\s*(echo|export|fi|done|esac)\b|\$\{?\d|\[\[\s/m],
  ['javascript', 'JavaScript / TypeScript', /\b(const|let|var)\s+\w+\s*=|=>|\bfunction\b|console\.log|\brequire\(|\bimport\s+.*\bfrom\b|document\.|\basync\b/],
];
const LANG_NAME = Object.fromEntries(LANGS.map(([k, n]) => [k, n]).concat([['other', 'Other']]));

function detect(code) {
  let best = ['other', 0];
  LANGS.forEach(([k, , re]) => {
    const flags = re.flags.includes('g') ? re.flags : re.flags + 'g';
    const hits = (code.match(new RegExp(re.source, flags)) || []).length;
    if (hits > best[1]) best = [k, hits];
  });
  return best[0];
}

function functionsOf(code, lang) {
  const res = [];
  const pats = {
    python: /^[ \t]*(?:async\s+)?def\s+(\w+)\s*\(([^)]*)\)/gm,
    php: /function\s+(\w+)\s*\(([^)]*)\)/g,
    go: /\bfunc\s+(?:\([^)]*\)\s*)?(\w+)\s*\(([^)]*)\)/g,
    rust: /\bfn\s+(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)/g,
    java: /(?:public|private|protected|static|\s)+[\w<>\[\],\s]+\s+(\w+)\s*\(([^)]*)\)\s*(?:throws [\w, ]+)?\s*\{/g,
    csharp: /(?:public|private|protected|internal|static|async|override|\s)+[\w<>\[\],?\s]+\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
    cpp: /^[\w:<>*&\s]+?\b(\w+)\s*\(([^;{)]*)\)\s*(?:const\s*)?\{/gm,
    bash: /^(?:function\s+)?(\w+)\s*\(\)\s*\{/gm,
    javascript: /(?:function\s+(\w+)\s*\(([^)]*)\)|(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function\s*)?\(([^)]*)\)\s*=?>?|^\s*(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*\{)/gm,
  };
  const re = pats[lang];
  if (!re) return res;
  let m;
  const skip = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'function', 'main_loop']);
  while ((m = re.exec(code))) {
    const name = m[1] || m[3] || m[5];
    const params = (m[2] || m[4] || m[6] || '').trim();
    if (!name || skip.has(name)) continue;
    const line = code.slice(0, m.index).split('\n').length;
    if (!res.some((f) => f.name === name)) res.push({ name, params, line });
  }
  return res;
}

function commentAbove(lines, lineNo) {
  const out = [];
  for (let i = lineNo - 2; i >= 0 && out.length < 3; i--) {
    const t = lines[i].trim();
    const m = t.match(/^(?:\/\/+|#(?!include|!)|--|\*|\/\*\*?)\s?(.*?)(?:\*\/)?$/);
    if (m && m[1] && !/^[*\/]+$/.test(m[1])) out.unshift(m[1].trim()); else if (t === '' || /^\/\*\*?$|^\*\/$/.test(t)) { if (out.length) break; } else break;
  }
  return out.join(' ');
}

function explainLine(t, lang) {
  const s = t.trim();
  if (/^(import|from|using|#include|require|use)\b/.test(s) || /\brequire\(/.test(s)) return 'brings in code from another module or library';
  if (/^(export\s+)?(async\s+)?(def|function|func|fn)\b|^(public|private|protected)\b.*\(/.test(s)) return 'starts a function definition';
  if (/^(export\s+)?class\b|^(public\s+)?class\b|^struct\b|^impl\b/.test(s)) return 'defines a class or type';
  if (/^(if|elif|else if|unless)\b|^\}?\s*else\s*if\b/.test(s)) return 'checks a condition and runs the next block only when it is true';
  if (/^\}?\s*else\b/.test(s)) return 'runs when the previous condition was false';
  if (/^(for|foreach|while|loop)\b|\.forEach\(|\.map\(/.test(s)) return 'repeats the block for each item or while a condition holds';
  if (/^(try|begin)\b/.test(s)) return 'starts a block whose errors will be caught';
  if (/^(catch|except|rescue)\b|^\}\s*catch\b/.test(s)) return 'handles an error raised in the try block';
  if (/^return\b/.test(s)) return 'sends a value back to whoever called the function';
  if (/^(throw|raise)\b/.test(s)) return 'stops with an error';
  if (/^(SELECT|WITH)\b/i.test(s)) return 'reads rows from the database';
  if (/^(INSERT|UPDATE|DELETE)\b/i.test(s)) return 'changes rows in the database';
  if (/^(FROM|JOIN|LEFT JOIN|INNER JOIN)\b/i.test(s)) return 'chooses the table(s) to read from';
  if (/^WHERE\b/i.test(s)) return 'keeps only the rows that match a condition';
  if (/^(GROUP BY|ORDER BY|HAVING|LIMIT)\b/i.test(s)) return 'groups, sorts or limits the result';
  if (/^(console\.log|print|echo|printf|fmt\.Print|System\.out)/.test(s)) return 'prints output (often for debugging)';
  if (/\bawait\b/.test(s)) return 'waits for an asynchronous operation to finish';
  if (/^(const|let|var|val|my|auto|int|float|double|string|bool|\$\w+|\w+\s*:?=)/.test(s) || /^[\w.[\]'"]+\s*[+\-*/]?=[^=]/.test(s)) return 'stores a value in a variable';
  if (/^\w[\w.]*\(.*\);?$/.test(s)) return 'calls a function';
  return null;
}

export function explainCode(code, langChoice, depth) {
  const lang = !langChoice || langChoice === 'auto' ? detect(code) : langChoice;
  const lines = code.replace(/\r/g, '').split('\n');
  const meaningful = lines.filter((l) => l.trim() && !/^\s*(\/\/|#(?!include)|--|\*|\/\*)/.test(l));
  const fns = functionsOf(code, lang);
  const classes = [...code.matchAll(/^\s*(?:export\s+)?(?:public\s+|abstract\s+|final\s+)*(?:class|struct|interface|trait)\s+(\w+)/gm)].map((m) => m[1]);
  const imports = [...code.matchAll(/^\s*(?:import\s+(?:.+?\s+from\s+)?['"]?([\w@./-]+)|from\s+([\w.]+)\s+import|using\s+([\w.]+);|#include\s*[<"]([\w./]+)|(?:const|let|var)\s+\w+\s*=\s*require\(['"]([\w@./-]+)|use\s+([\w:\\]+))/gm)]
    .map((m) => m.slice(1).find(Boolean)).filter(Boolean);
  const count = (re) => (code.match(re) || []).length;
  const flow = {
    conditions: count(/\b(if|elif|else if|switch|case|unless)\b|\?[^?:\n]+:/g),
    loops: count(/\b(for|foreach|while|loop)\b|\.forEach\(|\.map\(|\.filter\(|\.reduce\(/g),
    errors: count(/\b(try|catch|except|rescue|finally)\b/g),
    async: count(/\b(async|await|Promise|then\()|\bgo\s+\w+\(|\bchan\b/g),
  };
  const calls = [...new Set([...code.matchAll(/\b(fetch|axios\.\w+|requests\.\w+|http\.\w+|curl_\w+|file_get_contents|open|fopen|readFile\w*|writeFile\w*|query|execute|exec|eval|setTimeout|setInterval|localStorage\.\w+|db\.\w+|cursor\.\w+)\s*\(/g)].map((m) => m[1]))];

  const out = [];
  out.push('Language: ' + LANG_NAME[lang] + (langChoice === 'auto' || !langChoice ? ' (detected)' : ''));
  out.push('Size: ' + lines.length + ' lines (' + meaningful.length + ' with code), ' + fns.length + ' function' + (fns.length === 1 ? '' : 's') + (classes.length ? ', ' + classes.length + ' class' + (classes.length === 1 ? '' : 'es') : '') + '.');

  // overview
  const head = commentAbove(lines, 2) || (lines[0].match(/^\s*(?:\/\/|#(?!!)|--)\s*(.+)/) || [])[1];
  out.push('');
  out.push('What it does');
  if (head) out.push('- The opening comment says: "' + head.slice(0, 200) + '"');
  if (lang === 'sql') {
    const tables = [...new Set([...code.matchAll(/\b(?:FROM|JOIN|INTO|UPDATE|TABLE)\s+([\w.`"[\]]+)/gi)].map((m) => m[1].replace(/[`"[\]]/g, '')))];
    out.push('- It is a database query' + (tables.length ? ' that works with: ' + tables.join(', ') : '') + '.');
    if (/\bJOIN\b/i.test(code)) out.push('- It combines rows from more than one table (JOIN).');
    if (/\bGROUP BY\b/i.test(code)) out.push('- It groups rows and calculates totals or counts per group.');
    if (/\bWHERE\b/i.test(code)) out.push('- It filters rows with a WHERE condition.');
    if (/\bORDER BY\b/i.test(code)) out.push('- It sorts the result.');
  }
  fns.slice(0, 12).forEach((f) => {
    const note = commentAbove(lines, f.line);
    const body = lines.slice(f.line - 1, f.line + 40).join('\n');
    const ret = (body.match(/\breturn\s+([^;\n]{1,60})/) || [])[1];
    out.push('- `' + f.name + '(' + f.params.replace(/\s+/g, ' ').slice(0, 60) + ')` on line ' + f.line +
      (note ? ': ' + note.slice(0, 160) : '') + (ret ? '. Returns ' + ret.trim() + '.' : '.'));
  });
  classes.slice(0, 6).forEach((c) => out.push('- Class `' + c + '` groups related data and functions.'));
  if (!fns.length && !classes.length && lang !== 'sql') out.push('- A script that runs top to bottom (no separate functions).');
  if (imports.length) out.push('- Uses: ' + [...new Set(imports)].slice(0, 10).join(', ') + '.');
  if (calls.length) out.push('- Talks to the outside world through: ' + calls.slice(0, 10).join(', ') + '.');

  out.push('');
  out.push('How it flows');
  out.push('- ' + flow.conditions + ' decision' + (flow.conditions === 1 ? '' : 's') + ' (if / switch), ' + flow.loops + ' loop' + (flow.loops === 1 ? '' : 's') +
    ', ' + flow.errors + ' error-handling block' + (flow.errors === 1 ? '' : 's') + (flow.async ? ', and asynchronous code (it waits for slow operations without blocking).' : '.'));

  // risks
  const risks = [];
  if (/\beval\s*\(|\bexec\s*\(/.test(code)) risks.push('`eval` / `exec` runs text as code: dangerous if any of it comes from users.');
  if (/(SELECT|INSERT|UPDATE|DELETE)[^;]*["'`]\s*(\+|\.|\$\{|%s|\{)/i.test(code) || /query\(\s*["'`][^"'`]*["'`]\s*(\+|\.)/.test(code)) risks.push('SQL is built by joining strings: use parameterised queries to avoid SQL injection.');
  if (/(api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["'][^"']{6,}/i.test(code)) risks.push('A key, token or password appears to be written in the code. Move it to an environment variable.');
  if (/\binnerHTML\s*=/.test(code)) risks.push('`innerHTML` with outside data can allow cross-site scripting (XSS). Prefer textContent.');
  if (/except\s*:/.test(code) || /catch\s*\(\s*\w*\s*\)\s*\{\s*\}/.test(code)) risks.push('An error is caught and silently ignored, which can hide bugs.');
  if (/\b(for|while)\b[^\n]*\n(?:[^\n]*\n){0,8}?[^\n]*\b(for|while)\b/.test(code)) risks.push('Loops inside loops: work grows with the square of the input size (O(n²)).');
  if (/\b(TODO|FIXME|HACK|XXX)\b/.test(code)) risks.push('Contains TODO/FIXME notes: unfinished parts.');
  if (/console\.log|\bprint\(|var_dump|dd\(/.test(code) && depth !== 'beginner') risks.push('Debug output (console.log / print) is still in the code.');
  if (/==[^=]/.test(code) && lang === 'javascript') risks.push('`==` converts types before comparing; `===` is usually safer in JavaScript.');
  if (depth !== 'beginner' || risks.length) {
    out.push('');
    out.push('Things to watch');
    out.push(risks.length ? risks.map((r) => '- ' + r).join('\n') : '- Nothing obviously risky was found by the automatic checks.');
  }

  if (depth !== 'expert') {
    out.push('');
    out.push('Line by line' + (meaningful.length > 25 ? ' (first 25 lines with code)' : ''));
    let shown = 0;
    lines.forEach((l, i) => {
      if (shown >= 25 || !l.trim()) return;
      const why = explainLine(l, lang);
      if (!why) return;
      out.push('- Line ' + (i + 1) + ': `' + l.trim().slice(0, 70) + '` ' + why + '.');
      shown++;
    });
  }
  return out.join('\n');
}
