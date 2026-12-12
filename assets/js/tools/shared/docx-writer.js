/**
 * assets/js/tools/shared/docx-writer.js
 * Builds a real .docx (Office Open XML) file in the browser, with no library:
 * paragraphs with runs (bold, italic, size), headings, page breaks and PNG
 * pictures, zipped with a tiny ZIP writer (deflate when the browser has
 * CompressionStream, stored otherwise).
 *
 *   const doc = new DocxBuilder({ pageWidthPt, pageHeightPt, marginPt });
 *   doc.paragraph([{ text, bold, italic, sizePt }], { style: 'Heading1', align: 'center', spaceAfterPt })
 *   doc.image(pngBytes, widthPx, heightPx)
 *   doc.pageBreak()
 *   const blob = await doc.toBlob()
 */

const enc = new TextEncoder();

function esc(s) {
  return String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ------------------------------------------------------------- ZIP writer */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
async function deflateRaw(bytes) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch (e) { return null; }
}

function dosTime(d) {
  const t = d instanceof Date && !isNaN(d) && d.getFullYear() >= 1980 ? d : new Date(1980, 0, 1);
  return {
    time: (t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1),
    date: ((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate(),
  };
}

/** files: [{ name, data: string|Uint8Array, store?: bool, date?: Date }] -> ZIP Blob. */
export async function zip(files) {
  let total = 0;
  for (const f of files) total += typeof f.data === 'string' ? f.data.length * 3 : f.data.length;
  if (files.length > 65535 || total > 4000000000) throw new Error('That is too much for one ZIP made in the browser (over 65,535 files or 4 GB).');
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    let body = data, method = 0;
    if (!f.store) {
      const d = await deflateRaw(data);
      if (d && d.length < data.length) { body = d; method = 8; }
    }
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
    const dt = dosTime(f.date);
    local.setUint16(8, method, true); local.setUint16(10, dt.time, true); local.setUint16(12, dt.date, true);
    local.setUint32(14, crc, true); local.setUint32(18, body.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), name, body);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, method, true); cen.setUint16(12, dt.time, true); cen.setUint16(14, dt.date, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, body.length, true); cen.setUint32(24, data.length, true);
    cen.setUint16(28, name.length, true); cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + body.length;
  }
  const cenSize = central.reduce((s, p) => s + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cenSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

/* ----------------------------------------------------------- DOCX builder */
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';

export class DocxBuilder {
  constructor(opts) {
    const o = opts || {};
    this.pageW = Math.round((o.pageWidthPt || 612) * 20);
    this.pageH = Math.round((o.pageHeightPt || 792) * 20);
    this.margin = Math.round((o.marginPt == null ? 72 : o.marginPt) * 20);
    this.body = [];
    this.media = [];
    this.title = o.title || 'Converted document';
  }

  paragraph(runs, opts) {
    const o = opts || {};
    const ppr = [];
    if (o.style) ppr.push('<w:pStyle w:val="' + o.style + '"/>');
    if (o.keepNext) ppr.push('<w:keepNext/>');
    if (o.spaceAfterPt != null || o.spaceBeforePt != null) {
      ppr.push('<w:spacing' + (o.spaceBeforePt != null ? ' w:before="' + Math.round(o.spaceBeforePt * 20) + '"' : '') +
        (o.spaceAfterPt != null ? ' w:after="' + Math.round(o.spaceAfterPt * 20) + '"' : '') + '/>');
    }
    if (o.indentPt) ppr.push('<w:ind w:left="' + Math.round(o.indentPt * 20) + '"/>');
    if (o.align) ppr.push('<w:jc w:val="' + o.align + '"/>');
    const rs = (runs || []).filter((r) => r && r.text !== '').map((r) => {
      const rpr = [];
      if (r.font) rpr.push('<w:rFonts w:ascii="' + esc(r.font) + '" w:hAnsi="' + esc(r.font) + '" w:cs="' + esc(r.font) + '"/>');
      if (r.bold) rpr.push('<w:b/>');
      if (r.italic) rpr.push('<w:i/>');
      if (r.color) rpr.push('<w:color w:val="' + r.color + '"/>');
      if (r.sizePt) rpr.push('<w:sz w:val="' + Math.round(r.sizePt * 2) + '"/><w:szCs w:val="' + Math.round(r.sizePt * 2) + '"/>');
      return '<w:r>' + (rpr.length ? '<w:rPr>' + rpr.join('') + '</w:rPr>' : '') +
        '<w:t xml:space="preserve">' + esc(r.text) + '</w:t></w:r>';
    });
    this.body.push('<w:p>' + (ppr.length ? '<w:pPr>' + ppr.join('') + '</w:pPr>' : '') + rs.join('') + '</w:p>');
  }

  pageBreak() { this.body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); }

  /** PNG bytes; scaled to the text width, keeping its shape. */
  image(png, widthPx, heightPx, opts) {
    const o = opts || {};
    const id = this.media.length + 1;
    this.media.push({ name: 'image' + id + '.png', data: png });
    const maxW = (this.pageW - 2 * this.margin) * 635;          // twips -> EMU
    const maxH = (this.pageH - 2 * this.margin) * 635 - 20000;
    let cx = maxW, cy = Math.round(maxW * heightPx / widthPx);
    if (cy > maxH) { cy = maxH; cx = Math.round(maxH * widthPx / heightPx); }
    const alt = esc(o.alt || 'Page ' + id);
    this.body.push('<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>' +
      '<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
      '<wp:docPr id="' + id + '" name="Picture ' + id + '" descr="' + alt + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>' +
      '<pic:nvPicPr><pic:cNvPr id="' + id + '" name="image' + id + '.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rImg' + id + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>');
  }

  async toBlob() {
    const sect = '<w:sectPr><w:pgSz w:w="' + this.pageW + '" w:h="' + this.pageH + '"' + (this.pageW > this.pageH ? ' w:orient="landscape"' : '') + '/>' +
      '<w:pgMar w:top="' + this.margin + '" w:right="' + this.margin + '" w:bottom="' + this.margin + '" w:left="' + this.margin + '" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr>';
    const document = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ' + NS + '><w:body>' +
      (this.body.length ? this.body.join('') : '<w:p/>') + sect + '</w:body></w:document>';
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/><w:ind w:left="360" w:hanging="360"/></w:pPr></w:style>' +
      '</w:styles>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      this.media.map((m, i) => '<Relationship Id="rImg' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + m.name + '"/>').join('') +
      '</Relationships>';
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>' },
      { name: 'docProps/core.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + esc(this.title) + '</dc:title><dc:creator>Shehanly PDF to Word</dc:creator>' +
        '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>' },
      { name: 'docProps/app.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Shehanly</Application></Properties>' },
      { name: 'word/document.xml', data: document },
      { name: 'word/styles.xml', data: styles },
      { name: 'word/_rels/document.xml.rels', data: rels },
      ...this.media.map((m) => ({ name: 'word/media/' + m.name, data: m.data, store: true })),
    ];
    const blob = await zip(files);
    return new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
}
