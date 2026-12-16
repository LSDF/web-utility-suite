/** SEO, Open Graph and Twitter meta tags with a Google result preview. */
import { formTool } from './shared/form-tool.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const mount = formTool({
  fields: [
    { id: 'title', label: 'Page title', type: 'text', value: 'Best Shawarma in JLT | Zaatar House Dubai', wide: true, hint: 'Aim for 50 to 60 characters.' },
    { id: 'desc', label: 'Meta description', type: 'textarea', rows: 3, value: 'Fresh Lebanese shawarma, wraps and grills in JLT, Dubai. Order online for delivery or visit us near Cluster D. Open daily until 2am.', hint: 'Aim for 120 to 155 characters.' },
    { id: 'url', label: 'Page URL', type: 'text', value: 'https://example.com/', wide: true },
    { id: 'image', label: 'Share image URL (1200 x 630)', type: 'text', value: '', wide: true },
    { id: 'site', label: 'Site name', type: 'text', value: 'Zaatar House' },
    { id: 'robots', label: 'Search engines', type: 'select', value: 'index, follow', options: [['index, follow', 'Index this page'], ['noindex, follow', 'Do not index this page']] },
  ],
  compute(v) {
    if (!v.title.trim()) return null;
    const t = esc(v.title.trim()), d = esc(v.desc.trim()), u = esc(v.url.trim()), img = esc(v.image.trim()), s = esc(v.site.trim());
    const lines = [
      '<title>' + t + '</title>',
      '<meta name="description" content="' + d + '">',
      '<meta name="robots" content="' + v.robots + '">',
      u ? '<link rel="canonical" href="' + u + '">' : '',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="' + t + '">',
      '<meta property="og:description" content="' + d + '">',
      u ? '<meta property="og:url" content="' + u + '">' : '',
      s ? '<meta property="og:site_name" content="' + s + '">' : '',
      img ? '<meta property="og:image" content="' + img + '">' : '',
      '<meta name="twitter:card" content="' + (img ? 'summary_large_image' : 'summary') + '">',
      '<meta name="twitter:title" content="' + t + '">',
      '<meta name="twitter:description" content="' + d + '">',
      img ? '<meta name="twitter:image" content="' + img + '">' : '',
    ].filter(Boolean);
    const tl = v.title.trim().length, dl = v.desc.trim().length;
    const preview = '<div style="font-family:Arial,sans-serif;max-width:600px"><div style="font-size:13px;color:#4d5156">' + (u || 'https://example.com') + '</div><div style="font-size:20px;color:#1a0dab;margin:2px 0">' + esc(v.title.trim().slice(0, 60)) + (tl > 60 ? '…' : '') + '</div><div style="font-size:14px;color:#4d5156;line-height:1.5">' + esc(v.desc.trim().slice(0, 158)) + (dl > 158 ? '…' : '') + '</div></div>';
    return { rows: [['Title length', tl + ' characters' + (tl > 60 ? ' (may be cut)' : tl < 30 ? ' (short)' : ' (good)'), true], ['Description length', dl + ' characters' + (dl > 158 ? ' (may be cut)' : dl < 70 ? ' (short)' : ' (good)')]], text: lines.join('\n'), html: '<p class="label">Google preview (approximate)</p>' + preview };
  },
  textLabel: 'Paste this inside <head>', htmlPreview: true, textRows: 10,
});
