/** Markdown to clean HTML with a live preview. Supports the common syntax. */
import { textTool } from './shared/text-tool.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => (/^(https?:|mailto:|\/|#)/i.test(u) ? '<a href="' + u + '">' + t + '</a>' : t))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>').replace(/~~([^~]+)~~/g, '<del>$1</del>');
}
function md(src) {
  const lines = src.replace(/\r/g, '').split('\n'); const out = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)/))) { out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); i++; continue; }
    if (/^(\*\s*\*\s*\*|-{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(l)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); out.push('<blockquote><p>' + inline(buf.join(' ')) + '</p></blockquote>'); continue; }
    if (/^\s*[-*+]\s+/.test(l)) { const buf = []; while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) buf.push('<li>' + inline(lines[i++].replace(/^\s*[-*+]\s+/, '')) + '</li>'); out.push('<ul>\n' + buf.join('\n') + '\n</ul>'); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { const buf = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) buf.push('<li>' + inline(lines[i++].replace(/^\s*\d+[.)]\s+/, '')) + '</li>'); out.push('<ol>\n' + buf.join('\n') + '\n</ol>'); continue; }
    if (!l.trim()) { i++; continue; }
    const buf = []; while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+[.)]\s)/.test(lines[i])) buf.push(lines[i++]);
    out.push('<p>' + inline(buf.join('\n')).replace(/\n/g, '<br>\n') + '</p>');
  }
  return out.join('\n');
}
export const mount = textTool({
  inputLabel: 'Markdown', sample: '# Weekly menu\n\nFresh **Lebanese** food, made *daily*.\n\n- Chicken shawarma\n- Falafel wrap\n- Fattoush\n\n> Order on [our website](https://example.com).\n\n```\nOpen 10am - 2am\n```',
  transform(text) { const html = md(text); return { text: html, html }; },
  outputLabel: 'HTML', downloadName: 'converted.html', downloadMime: 'text/html',
  footer: 'Supports headings, bold, italic, strikethrough, links, images, lists, quotes, code and horizontal rules. Raw HTML in the input is escaped for safety.',
});
