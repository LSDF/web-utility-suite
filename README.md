# Shehanly — free online tools (shehanly.com)

SEO-friendly PHP + Tailwind utility site with 15 free tools (PDF/Word converters,
QR and barcode generators, hash, Base64, JSON, JWT, word counter, password
generator, temp mail, DNS lookup, AI summarizer and code explainer) plus a blog
of 28 guides. Monetised with Google AdSense, hosted on Hostinger, deployed from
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
| `index.php` | Tool pages, home, About/Contact/Privacy/Terms/Disclaimer |
| `article.php` | Blog index (`/blog`, auto-generated) and `*-guide` posts |
| `config/routes.php` | Tools and static pages |
| `config/pages*.php` | Blog posts. **Add each new post in a new file** — overwriting an existing file deletes the posts in it (8 posts were lost this way and restored in `pages-restored.php`) |
| `partials/head-common.php` | GA4 + AdSense + CSS for every page |
| `partials/ad.php` | Labelled ad units, `wus_ad('top')` etc. |
| `api/*.php` | Server proxies (keys live only in `config/secrets.php`) |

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
