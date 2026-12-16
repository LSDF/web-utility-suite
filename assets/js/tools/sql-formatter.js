/** Readable SQL: keywords on new lines, upper-case, simple indentation. */
import { textTool } from './shared/text-tool.js';
const MAJOR = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN', 'CROSS JOIN', 'JOIN', 'ON', 'WITH', 'RETURNING'];
const MINOR = ['AND', 'OR'];
const OTHER = ['AS', 'IN', 'NOT', 'NULL', 'IS', 'LIKE', 'BETWEEN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ASC', 'DESC', 'EXISTS', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'DEFAULT', 'INTO'];
export const mount = textTool({
  inputLabel: 'SQL', placeholder: 'select id, name from users where active = 1 order by name', sample: "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.country = 'AE' and o.created_at > '2026-01-01' group by u.id, u.name having count(o.id) > 2 order by orders desc limit 20",
  options: [{ id: 'case', label: 'Keywords', choices: [['upper', 'UPPER CASE'], ['lower', 'lower case']] }],
  transform(sql, o) {
    const strings = [];
    let s = sql.replace(/'(?:[^']|'')*'|"(?:[^"])*"/g, (m) => { strings.push(m); return '\u0000' + (strings.length - 1) + '\u0000'; });
    s = s.replace(/\s+/g, ' ').trim();
    const kw = (w) => (o.case === 'upper' ? w.toUpperCase() : w.toLowerCase());
    [...MAJOR, ...MINOR, ...OTHER].sort((a, b) => b.length - a.length).forEach((k) => {
      s = s.replace(new RegExp('\\b' + k.replace(/ /g, '\\s+') + '\\b', 'gi'), kw(k));
    });
    MAJOR.sort((a, b) => b.length - a.length).forEach((k) => { s = s.replace(new RegExp('(?<!\\b(?:left|right|inner|outer|cross|full|LEFT|RIGHT|INNER|OUTER|CROSS|FULL|union|UNION|insert|INSERT|delete|DELETE|group|GROUP|order|ORDER))\\s+(' + kw(k) + ')\\b', 'g'), (m, x) => (/^(on)$/i.test(x) ? '\n    ' : '\n') + x); });
    MINOR.forEach((k) => { s = s.replace(new RegExp('\\s+(' + kw(k) + ')\\s+', 'g'), '\n  $1 '); });
    s = s.replace(/,\s*/g, ',\n  ').replace(/\n(select|SELECT) /g, '\n$1\n  ').replace(/^(select|SELECT) /, '$1\n  ');
    s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => strings[+i]);
    return s.trim();
  },
  outputLabel: 'Formatted SQL', downloadName: 'query.sql',
  footer: 'A light formatter for reading and sharing queries. It does not check that the SQL is valid. Strings in quotes are left untouched.',
});
