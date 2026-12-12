# Shehanly — free online tools (shehanly.com)

SEO-friendly PHP + Tailwind utility site with 28 free tools (PDF/Word converters,
image compressor/resizer/converter, loan EMI, percentage and age calculators, UAE
VAT and gratuity, QR and barcode generators, hash, Base64, JSON, JWT, UUID,
timestamp and color converters, case converter, lorem ipsum, word counter,
password generator, temp mail, DNS lookup, AI summarizer and code explainer),
10 category hub pages and a blog. Monetised with Google AdSense, hosted on Hostinger, deployed from
GitHub Actions over FTPS.

## AdSense setup checklist

1. `ads.txt` already lists `pub-8874510977651498`. Keep it at the site root.
2. The AdSense loader and the `google-adsense-account` meta tag are in
   `partials/head-common.php`, which every page includes.
3. In AdSense: **Sites > Add site > shehanly.com > Request review**.
4. Turn on **Auto ads** for shehanly.com (Ads > By site).
5. Optional manual units for higher RPM: create Display ads (and one In-article ad),
   then put the slot numbers in `config/secrets.php` on the server:

   ```php
   'ADSENSE_SLOT_TOP'        => '1234567890', // below the page intro
   'ADSENSE_SLOT_AFTER_TOOL' => '1234567890', // under each tool
   'ADSENSE_SLOT_IN_ARTICLE' => '1234567890', // middle of blog posts
   'ADSENSE_SLOT_BOTTOM'     => '1234567890', // end of every page
   ```

   Empty slots print nothing, so Auto ads alone also works.
6. **Privacy & messaging > European regulations**: create and publish the Google
   consent message (required for EEA, UK and Switzerland traffic). The
   "Privacy and cookie settings" footer link reopens it.
7. Submit `https://shehanly.com/sitemap.xml` in Google Search Console.

## Structure

| Path | Purpose |
| --- | --- |
| `index.php` | Home, tool pages, category hubs (`/image-tools`...), About/Contact/Privacy/Terms/Disclaimer |
| `config/categories.php` | Category order, icons and hub page copy (one hub page per category) |
| `config/tools-more.php` | Tools added Dec 2026. **Add new tools in a new file** like this and merge it at the end of `routes.php` |
| `config/tool-content-more.php` | How-to, tips, uses and FAQ for those tools |
| `config/layout.php` | Shared helpers: categories, icons, tool cards, search index |
| `partials/topbar.php` | Header with the "All tools" mega menu (also the mobile menu) and search |
| `assets/js/chrome.js` | Menu, search (`/` shortcut), theme, recently used tools, share buttons |
| `article.php` | Blog index (`/blog`, auto-generated) and `*-guide` posts |
| `config/routes.php` | Tools and static pages |
| `config/pages*.php` | Blog posts. **Add each new post in a new file** — overwriting an existing file deletes the posts in it (8 posts were lost this way and restored in `pages-restored.php`) |
| `partials/head-common.php` | GA4 + AdSense + CSS for every page |
| `partials/ad.php` | Labelled ad units, `wus_ad('top')` etc. |
| `api/*.php` | Server proxies (keys live only in `config/secrets.php`). `convert.php` is no longer used: both converters run in the browser |
| `assets/vendor/` | pdf.js, mammoth, jsPDF, html2canvas, DOMPurify for the in-browser converters (see NOTICE.txt) |

## SEO content

- `config/tool-content.php`: how-to steps, uses, tips and extra FAQs for each tool page.
- Share images: `assets/img/og/<slug>.png`. Regenerate after adding pages:

  ```bash
  php -r 'define("WUS_ROOT",getcwd()); require "config/bootstrap.php"; echo json_encode(array_values(array_map(fn($r)=>["slug"=>$r["slug"],"h1"=>$r["h1"],"category"=>$r["category"]??null,"published"=>$r["published"]??null], wus_all_routes())));' | python3 scripts/make_og.py assets/img/og
  ```

## CSS

Tailwind is compiled, not loaded from the CDN:

```bash
npm ci && npm run build:css   # writes assets/css/app.css
```

The deploy workflow rebuilds it on every push to `main`.

## Unrelated files

`main.py`, `tools/`, `frontend/`, `Procfile`, `requirements.txt` and
`runtime.txt` belong to a separate Python OSINT app (Railway). They are excluded
from the Hostinger deploy and blocked by `.htaccess`; move them to their own repo
when convenient.

## Layout (Dec 2026)

- No left sidebar: a sticky header with an "All tools" mega menu links every
  tool and category hub from every page, and the footer does the same.
- Visible breadcrumbs (Home / Category hub / Tool) match the BreadcrumbList JSON-LD.
- Category hub pages (`/pdf-tools`, `/image-tools`, `/calculators`, `/uae-tools`,
  `/developer-tools`, `/text-tools`, `/everyday-tools`, `/security-tools`,
  `/privacy-tools`, `/ai-tools`) use CollectionPage + ItemList schema and are in the sitemap.
- The 300x600 sticky rail ad now shows from 1024px wide (was 1280px), on tool pages
  and blog posts. In-content units: after the tool, mid-content, bottom.
- Tool counts on the homepage are computed (`{n}`, `{client}`, `{server}` tokens in
  the home route), so adding a tool never leaves a stale number.

## Converters and AI tools without API keys (Dec 2026)

- **PDF to Word** (`assets/js/tools/pdf-to-word.js`) reads the PDF with pdf.js and writes a real
  .docx with `shared/docx-writer.js`: paragraphs, headings, bold/italic, fonts, bullets; scanned
  pages become pictures; an "Exact look" mode puts every page in as a picture. No upload.
- **Word to PDF** (`assets/js/tools/word-to-pdf.js`) turns the .docx into HTML with mammoth and
  renders A4/Letter pages into a PDF (all languages, RTL too). "Selectable text" uses the browser's
  own Save as PDF.
- **Text Summarizer / Code Explainer** call `/api/ai.php` first. With no `AI_API_KEY` (or if the
  provider fails) they fall back to `shared/local-ai.js`, which runs in the browser. Add a key
  (for example a free Groq key: `AI_API_BASE=https://api.groq.com/openai/v1`) to get full AI answers.
- `app.js` versions every tool import with its own `?v=`, and JavaScript is cached for one day,
  so a deploy reaches returning visitors quickly.

## File converters (Dec 2026)

`/file-converters` hub: RAR to ZIP, 7Z to ZIP, Archive to ZIP (TAR, TAR.GZ, ISO, CAB...), Unzip online
and Create ZIP, all in `assets/js/tools/shared/archive-tool.js`. Reading uses libarchive.js
(`assets/vendor/libarchive/`, WebAssembly, MIT); ZIPs are written by the ZIP writer in
`shared/docx-writer.js` (libarchive.js 2.0.2 writes empty ZIP/7Z files, so it is used for reading only).
There is no ZIP to RAR: creating RAR needs WinRAR's proprietary compressor.

## User satisfaction features (Dec 2026)

- **Feedback** on every tool page ("Did this tool do what you needed?"): votes, reasons and comments
  go to `api/feedback.php` -> `storage/feedback.jsonl` (no IP), plus a GA4 `tool_feedback` event.
  Set `FEEDBACK_KEY` in `config/secrets.php`, then read the summary at
  `https://shehanly.com/api/feedback.php?key=YOUR_KEY` (tools with the most problems first).
- **Favourites** (star button on tool pages, list on the homepage) and recently used tools: localStorage only.
- **Drop a file anywhere** on a file tool's page, or **paste** a screenshot with Ctrl+V.
- **Back-to-top** button, **self-hosted Inter** font (no Google Fonts request).
