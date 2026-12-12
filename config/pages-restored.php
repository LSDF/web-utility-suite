<?php
/**
 * config/pages-restored.php
 * Eight guides that were accidentally deleted when later posts overwrote
 * their config file. Recovered verbatim from git history on 11 Dec 2026.
 */
return array (
  'url-encoder-guide' => 
  array (
    'slug' => 'url-encoder-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'URL Encode Guide',
    'published' => '2026-09-06',
    'title' => 'How to URL Encode and Decode Without Leaking the Query String (2026)',
    'h1' => 'How to URL encode and decode without leaking the query string',
    'description' => 'A 2026 guide to percent-encoding in the browser: encodeURI vs encodeURIComponent vs form-urlencoded, why pasting a live URL into a random encoder is a leak, and a 30-second workflow that never leaves the tab.',
    'keywords' => 'url encode online, url decode no upload, percent encoding, encodeURIComponent vs encodeURI, form urlencoded plus, decode query string locally, shehanly',
    'intro' => 'A URL looks public until you remember what people hide in it: search terms, reset tokens, invite codes, session leftovers, a customer id sitting next to a signature. The moment an encoder posts that string to print %20, the query is no longer only yours. This guide shows how to percent-encode and decode in the tab, which mode to pick, and why plus and %20 are not the same job.',
    'body' => 
    array (
      0 => 'Last updated: 6 September 2026. Written for developers, support engineers, QA and anyone who just copied a broken link out of a ticket and needs the original characters without handing the whole address to a stranger.',
      1 => 
      array (
        'h2' => 'What percent-encoding actually does',
      ),
      2 => 'A URL can only carry a safe subset of ASCII. Space, emoji, Sinhala, a slash that is data and not a path, a question mark that belongs inside a value: all of those must become a percent sign and two hex digits. Space becomes %20. A raw & inside a parameter value becomes %26 so it does not split the query.',
      3 => 'That is encoding, not encryption. Anyone can reverse it. Treat a percent-encoded query as sensitive as the plaintext it hides.',
      4 => 
      array (
        'h2' => 'Why most online URL encoders are a leak',
      ),
      5 => 'Search url encode and the first results look harmless. Paste, click Encode, copy. What they hide is the POST. A password-reset link, an OAuth redirect with a code, a signed download URL with a customer id is now a copy on a box you do not run.',
      6 => 'Some tools keep Recent URLs. Some wrap the result in a share link. A unique token in a query string is identifying even after you close the tab. Support teams paste production callbacks into converters every day. That is how secrets leave the company without a ticket.',
      7 => 
      array (
        'h2' => 'The safe pattern: encode in the tab',
      ),
      8 => 'Shehanly encodes and decodes with encodeURI, encodeURIComponent and a form-urlencoded mode that turns spaces into plus. A query inspector splits the decoded address into keys and values so you can read the parameters without a second tool. Nothing is posted. Watch Network while you paste a 4 KB callback. You should see static assets only.',
      9 => 
      array (
        'link' => 
        array (
          'href' => '/url-encoder',
          'text' => 'Open the browser URL encoder',
        ),
      ),
      10 => 
      array (
        'h2' => 'Pick the mode before you hit Encode',
      ),
      11 => 
      array (
        'ul' => 
        array (
          0 => 'encodeURIComponent: one parameter value. This is the default. It encodes &, =, ?, # and slash so the value cannot break the URL around it.',
          1 => 'encodeURI: a whole address. It leaves : / ? # and the structural characters alone so https:// stays a URL.',
          2 => 'application/x-www-form-urlencoded: HTML form bodies and some older query styles. Space becomes + instead of %20. Decode must turn + back into space first.',
        ),
      ),
      12 => 'Wrong mode is the number one afternoon-killer. encodeURI on a single value leaves the ampersand raw and the query splits. encodeURIComponent on a full URL turns https:// into noise. Form mode on a path that never used plus invents spaces that were never there.',
      13 => 
      array (
        'h2' => 'A 30-second workflow when a link looks broken',
      ),
      14 => 
      array (
        'ul' => 
        array (
          0 => 'Copy the raw string only. Do not copy surrounding quotes or a trailing period from the email.',
          1 => 'Open the encoder on shehanly.com. Confirm the URL.',
          2 => 'Paste. If you already see %2F or %20, hit Decode. If the string has spaces or non-ASCII, hit Encode.',
          3 => 'Choose component when you are encoding one value. Choose uri when the whole address must stay clickable. Choose form when the source was a POST body or an old + spaced query.',
          4 => 'Read the query table if the output is a full URL. Confirm the token, the id, the redirect.',
          5 => 'Copy the result and close the tab. The original paste never left the machine.',
        ),
      ),
      15 => 
      array (
        'link' => 
        array (
          'href' => '/url-encoder',
          'text' => 'Encode or decode locally now',
        ),
      ),
      16 => 
      array (
        'h2' => 'The errors that waste an afternoon',
      ),
      17 => 
      array (
        'ul' => 
        array (
          0 => 'Double encoding. %20 encoded again becomes %2520. Decode once. If you still see percent digits, decode again on purpose, not by habit.',
          1 => 'Plus versus %20. In a path, + is a plus. In form-urlencoded, + is a space. Pick the mode that matches the source.',
          2 => 'Smart quotes and a trailing slash copied from Slack. They look invisible and break decodeURIComponent.',
          3 => 'Encoding a whole callback with component mode. The slashes die and the browser can no longer parse the address.',
          4 => 'Leaving a raw space in a query. Some servers accept it. Email clients and chat apps will split the link at the space.',
        ),
      ),
      18 => 'If decode throws URI malformed, a percent sign is missing its two hex digits. You copied a truncated log line. Restore the missing bytes or cut the string at the last complete % pair.',
      19 => 
      array (
        'h2' => 'What a URL tool must never do',
      ),
      20 => 
      array (
        'ul' => 
        array (
          0 => 'It must not POST the textarea to print percent digits.',
          1 => 'It must not create a public /p/abc123 link of your last paste.',
          2 => 'It must not call the output encrypted.',
          3 => 'It must not phone home with a sample of query keys for product analytics.',
          4 => 'It must not ask you to log in to copy the result.',
        ),
      ),
      21 => 'A fast test: paste https://example.com/?q=hello world, open DevTools, watch Network. If a request carries the address, close the tab.',
      22 => 
      array (
        'h2' => 'Pair it with the rest of the stack',
      ),
      23 => 
      array (
        'link' => 
        array (
          'href' => '/base64-guide',
          'text' => 'Base64-decode a wrapped value before you percent-decode it',
        ),
      ),
      24 => 
      array (
        'link' => 
        array (
          'href' => '/json-formatter-guide',
          'text' => 'Pretty-print JSON you pulled out of a query parameter',
        ),
      ),
      25 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder-guide',
          'text' => 'Decode a JWT that arrived as a URL fragment',
        ),
      ),
      26 => 
      array (
        'link' => 
        array (
          'href' => '/hash-generator-guide',
          'text' => 'Hash the canonical query string without uploading it',
        ),
      ),
      27 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      28 => 'People search url encode because a link broke in transit or a parameter needs to travel. The honest page tells them the paste is often a secret, which JavaScript function matches the job, why plus is not always a space, and then hands them the tool. That is the Shehanly pattern: rank for the job, teach the risk, finish the job.',
      29 => 
      array (
        'link' => 
        array (
          'href' => '/url-encoder',
          'text' => 'URL encode and decode locally',
        ),
      ),
      30 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      31 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'What is the difference between encodeURI and encodeURIComponent?',
        1 => 'encodeURI is for a whole address and leaves structural characters alone. encodeURIComponent is for one value and encodes &, =, ?, # and slash so the value cannot break the URL.',
      ),
      1 => 
      array (
        0 => 'Does Shehanly upload my URL?',
        1 => 'No. Encode and decode run in the browser. Watch the Network tab if you want proof.',
      ),
      2 => 
      array (
        0 => 'Why does decode fail with URI malformed?',
        1 => 'A lone % without two hex digits, a truncated copy-paste, or a string that was already cut by a chat client. Fix the percent pair and try again.',
      ),
      3 => 
      array (
        0 => 'When should I use the + space mode?',
        1 => 'When the source is application/x-www-form-urlencoded: HTML forms and some older query strings. Paths and modern query values usually want %20.',
      ),
    ),
  ),
  'base64-guide' => 
  array (
    'slug' => 'base64-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'Base64 Guide',
    'published' => '2026-09-05',
    'title' => 'How to Encode and Decode Base64 Without Uploading the Payload (2026)',
    'h1' => 'How to encode and decode Base64 without uploading the payload',
    'description' => 'A 2026 guide to Base64 encode and decode in the browser: why pasting a token into a random converter is a leak, how UTF-8 and URL-safe alphabets actually work, and a 30-second workflow that never leaves the tab.',
    'keywords' => 'base64 encode online, base64 decode no upload, url safe base64, utf-8 base64 converter, decode base64 locally, shehanly',
    'intro' => 'Base64 looks like noise until you remember what people paste into it: basic-auth headers, JWT segments, data URIs, API tokens wrapped for a config file. The moment a converter posts that string to print readable text, the secret is no longer only yours. This guide shows how to encode and decode in the tab, when to flip the URL-safe alphabet, and why Base64 is never encryption.',
    'body' => 
    array (
      0 => 'Last updated: 5 September 2026. Written for developers, pentesters, support engineers and anyone who just copied a long string out of a log and needs the original bytes without handing them to a stranger.',
      1 => 
      array (
        'h2' => 'What Base64 actually does',
      ),
      2 => 'Base64 turns raw bytes into 64 printable ASCII characters so the payload can sit in email, JSON, HTML or a query string without breaking the container. Every 3 bytes become 4 characters. Padding with = fills the last block. That is the whole trick.',
      3 => 'It is an encoding. Anyone can reverse it. There is no key. If the input was a password, the output is the same password wearing a costume. Treat a Base64 blob as sensitive as the bytes it hides.',
      4 => 
      array (
        'h2' => 'Why most online Base64 sites are a leak',
      ),
      5 => 'Search base64 decode and the first results look harmless. Paste, click Decode, copy. What they hide is the POST. A bearer token, a .pem wrapped as text, a customer export stuffed into a data URI is now a copy on a box you do not run.',
      6 => 'Some tools keep Recent strings. Some wrap the result in a share link. A unique token is identifying even after you close the tab. Support teams paste production headers into converters every day. That is how credentials leave the company without a ticket.',
      7 => 
      array (
        'h2' => 'The safe pattern: encode in the tab',
      ),
      8 => 'Shehanly encodes and decodes with TextEncoder, btoa and atob in the browser. UTF-8 is the default so Sinhala, Arabic and emoji survive the round trip. URL-safe mode swaps + and / for - and _ and drops padding so the value can sit in a query string. Nothing is posted. Watch Network while you paste a 200 KB dump. You should see static assets only.',
      9 => 
      array (
        'link' => 
        array (
          'href' => '/base64',
          'text' => 'Open the browser Base64 encoder',
        ),
      ),
      10 => 
      array (
        'h2' => 'A 30-second workflow when a log line looks like garbage',
      ),
      11 => 
      array (
        'ul' => 
        array (
          0 => 'Copy the raw string only. Do not copy surrounding JSON quotes unless they belong to the payload.',
          1 => 'Open the encoder on shehanly.com. Confirm the URL.',
          2 => 'Paste. If it looks like Base64 already, hit Decode. If it is plain text you need to wrap, hit Encode.',
          3 => 'Tick URL safe when the string must live in a query parameter or a filename.',
          4 => 'Copy the result and close the tab. The original paste never left the machine.',
        ),
      ),
      12 => 
      array (
        'link' => 
        array (
          'href' => '/base64',
          'text' => 'Encode or decode locally now',
        ),
      ),
      13 => 
      array (
        'h2' => 'Standard versus URL-safe versus UTF-8',
      ),
      14 => 
      array (
        'ul' => 
        array (
          0 => 'Standard Base64: email attachments, HTTP basic auth, classic data URIs. Alphabet is A-Z a-z 0-9 + / with = padding.',
          1 => 'URL-safe Base64: JWT payloads, signed cookies, query values. Alphabet swaps + / for - _ and often drops padding.',
          2 => 'UTF-8: the character set of the original text. A Latin-1 decoder will mangle every non-English string and then blame Base64.',
        ),
      ),
      15 => 'JWTs are three Base64URL segments joined by dots. Decode the middle segment in this tool if you only need the claims. Use the JWT decoder when you also want exp rendered as a local date.',
      16 => 
      array (
        'h2' => 'The errors that waste an afternoon',
      ),
      17 => 
      array (
        'ul' => 
        array (
          0 => 'Missing padding. Some libraries strip =. Add them back until the length is a multiple of 4, or use a decoder that does it for you.',
          1 => 'Newlines from email. MIME Base64 wraps at 76 characters. Strip whitespace before you decode.',
          2 => 'Mixing alphabets. A URL-safe string fed to a strict + / decoder dies on the first hyphen.',
          3 => 'Calling it encryption. A junior ticket that says we Base64 the API key is a finding, not a control.',
          4 => 'Smart quotes and trailing spaces copied from Slack. They look invisible and break atob.',
        ),
      ),
      18 => 'If decode prints garbage with black-diamond characters, you decoded the right Base64 into the wrong character set, or the source was binary and you asked for text. Download the bytes instead of forcing a string.',
      19 => 
      array (
        'h2' => 'What a Base64 tool must never do',
      ),
      20 => 
      array (
        'ul' => 
        array (
          0 => 'It must not POST the textarea to print ASCII.',
          1 => 'It must not create a public /p/abc123 link of your last paste.',
          2 => 'It must not call the output encrypted.',
          3 => 'It must not phone home with a sample of strings for product analytics.',
          4 => 'It must not ask you to log in to copy the result.',
        ),
      ),
      21 => 'A fast test: paste SGVsbG8=, open DevTools, watch Network. If a request carries the string, close the tab.',
      22 => 
      array (
        'h2' => 'Pair it with the rest of the stack',
      ),
      23 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder-guide',
          'text' => 'Decode a JWT in the browser without leaking the token',
        ),
      ),
      24 => 
      array (
        'link' => 
        array (
          'href' => '/json-formatter-guide',
          'text' => 'Pretty-print the JSON you just unwrapped',
        ),
      ),
      25 => 
      array (
        'link' => 
        array (
          'href' => '/hash-generator-guide',
          'text' => 'Hash the original bytes without uploading them',
        ),
      ),
      26 => 
      array (
        'link' => 
        array (
          'href' => '/url-encoder',
          'text' => 'Percent-encode the result if it still has to travel in a URL',
        ),
      ),
      27 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      28 => 'People search base64 decode because a string landed and they cannot read it. The honest page tells them the paste is often a secret, why the converter must stay in the tab, which alphabet to pick, and then hands them the tool. That is the Shehanly pattern: rank for the job, teach the risk, finish the job.',
      29 => 
      array (
        'link' => 
        array (
          'href' => '/base64',
          'text' => 'Encode and decode Base64 locally',
        ),
      ),
      30 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      31 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Is Base64 encryption?',
        1 => 'No. It is a reversible encoding. Anyone with the string can recover the original bytes. Use a real cipher if the payload must stay secret.',
      ),
      1 => 
      array (
        0 => 'Does Shehanly upload my text?',
        1 => 'No. Encode and decode run in the browser with TextEncoder and atob. Watch the Network tab if you want proof.',
      ),
      2 => 
      array (
        0 => 'Why does decode fail?',
        1 => 'Wrong alphabet, missing padding, leftover whitespace, or a truncated string. Strip spaces, restore = until the length is a multiple of 4, then try again.',
      ),
      3 => 
      array (
        0 => 'When do I use URL-safe Base64?',
        1 => 'When the value sits in a URL, a filename or a JWT. The standard + and / characters break those containers.',
      ),
    ),
  ),
  'qr-code-guide' => 
  array (
    'slug' => 'qr-code-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'QR Code Guide',
    'published' => '2026-09-01',
    'title' => 'How to Generate a QR Code Without Uploading Your Data (2026)',
    'h1' => 'How to generate a QR code without uploading your data',
    'description' => 'A 2026 guide to making static QR codes in the browser: when PNG beats SVG, which error-correction level survives print damage, why dynamic QR services track scans, and how to encode a URL or Wi-Fi string without sending it to a stranger.',
    'keywords' => 'qr code generator, free qr code no upload, static qr code, qr png svg download, wifi qr code, private qr generator, shehanly',
    'intro' => 'A QR code is just text drawn as a square. The moment a website asks you to create an account, shortens the URL for you, or promises scan analytics, it is no longer just drawing a square. This guide shows how to generate a static code in the tab, pick the right file format, and keep the payload off someone else\'s server.',
    'body' => 
    array (
      0 => 'Last updated: 1 September 2026. Written for small businesses, event organisers, developers and anyone who has watched a free QR site turn a menu link into a tracking pixel.',
      1 => 
      array (
        'h2' => 'What a QR code actually is',
      ),
      2 => 'A QR code is a 2D barcode. The payload lives in the image. There is no account behind a static code and nothing to expire unless you encoded a short link that you later delete. If the image encodes https://shehanly.com, every scan opens that URL until the domain dies.',
      3 => 'The square can hold a URL, plain text, a phone number, an SMS draft, a mailto, or a Wi-Fi credential string. Capacity depends on version and error correction. A short URL is easy. A 2,000-character dump is a dense, hard-to-scan mess. Keep the payload short.',
      4 => 
      array (
        'h2' => 'Static versus dynamic, and why most free generators lie',
      ),
      5 => 'A static code stores the real destination in the pixels. A dynamic code stores a short URL that redirects. Dynamic codes are how vendors sell scan counts, edit the destination later, and sometimes shut the code off when you stop paying.',
      6 => 'If the generator forces a signup, shows a dashboard of scans, or gives you a branded short domain you do not control, you are making a dynamic code. Fine for a campaign you want to retarget. Bad for a printed poster that must still work in 2029.',
      7 => 'The other lie is upload-to-render. Some sites send your URL to a server so they can log it, wrap it, or inject a landing page. You typed a private Wi-Fi password. They now have it.',
      8 => 
      array (
        'h2' => 'The safe pattern: draw the code in the browser',
      ),
      9 => 'Shehanly builds the QR locally with JavaScript. The payload never leaves the tab. There is no account, no short link, no scan log. You pick size, margin, colours and error-correction level, then download a PNG for screens or an SVG for print.',
      10 => 
      array (
        'link' => 
        array (
          'href' => '/qr-generator',
          'text' => 'Open the browser QR code generator',
        ),
      ),
      11 => 
      array (
        'h2' => 'A 60-second workflow for a poster, menu or business card',
      ),
      12 => 
      array (
        'ul' => 
        array (
          0 => 'Decide the exact destination first. Use the final URL, not a tracking redirect you do not own.',
          1 => 'Open the generator on shehanly.com. Confirm the URL. Paste the payload once.',
          2 => 'Start with error correction H if the code will be printed, stickered, or sit under a logo. Use M for a clean digital-only code.',
          3 => 'Keep contrast high. Dark modules on a light background. Do not invert unless you have tested every camera you care about.',
          4 => 'Export SVG for print and cut vinyl. Export PNG for Instagram, WhatsApp and slides.',
          5 => 'Scan the download with your own phone before you send the file to a printer. If your camera hesitates, enlarge the code or shorten the payload.',
        ),
      ),
      13 => 
      array (
        'link' => 
        array (
          'href' => '/qr-generator',
          'text' => 'Generate the QR code locally now',
        ),
      ),
      14 => 
      array (
        'h2' => 'PNG or SVG',
      ),
      15 => 'PNG is a raster. It looks sharp at the size you exported and turns muddy when a designer stretches it on an A2 board. SVG is a vector. A print shop can scale it to a shopfront without inventing extra pixels.',
      16 => 'Use PNG when the code will only ever live on a screen. Use SVG when ink is involved. If a printer asks for 300 DPI, give them the SVG and let their RIP do the work. Do not screenshot the page.',
      17 => 
      array (
        'h2' => 'Error correction is not decoration',
      ),
      18 => 
      array (
        'ul' => 
        array (
          0 => 'L recovers about 7 percent damage. Fine for a huge code on a clean screen.',
          1 => 'M recovers about 15 percent. A reasonable default for digital shares.',
          2 => 'Q recovers about 25 percent. Use it if the code will sit near a fold or a staple.',
          3 => 'H recovers about 30 percent. Use it for print, outdoor vinyl, and any code that will have a logo in the centre.',
        ),
      ),
      19 => 'Higher correction makes a denser code. If the square looks like noise, the payload is too long or the print size is too small. Shorten the URL before you drop the correction level.',
      20 => 
      array (
        'h2' => 'What you should encode, and what you should not',
      ),
      21 => 
      array (
        'ul' => 
        array (
          0 => 'A stable https URL you control. Best default.',
          1 => 'A Wi-Fi string only if the network is a guest SSID you are happy to publish on a wall.',
          2 => 'A tel: or mailto: for a card, if that number and inbox are meant to be public.',
          3 => 'Do not encode a live access token, an API key, a one-time password, or an admin login.',
          4 => 'Do not encode a document you would not tape to the same wall.',
        ),
      ),
      22 => 'A QR code is public the moment it is printed. Treat the payload like a billboard.',
      23 => 
      array (
        'h2' => 'What a QR generator must never do',
      ),
      24 => 
      array (
        'ul' => 
        array (
          0 => 'It must not send the payload to a server to draw a few black squares.',
          1 => 'It must not wrap your URL in a short link you cannot export or self-host.',
          2 => 'It must not require an account to download a watermark-free file.',
          3 => 'It must not expire a static code. Static codes do not expire. If a vendor says yours will, they redirected you.',
          4 => 'It must not hide the real destination behind a consent or ads interstitial.',
        ),
      ),
      25 => 'A fast test: generate a code for https://example.com, download it, and decode it with your camera. If the phone opens a different domain first, you were wrapped.',
      26 => 
      array (
        'h2' => 'Print size, quiet zone, and why cheap stickers fail',
      ),
      27 => 'Leave a quiet zone around the square. That empty margin is part of the spec. Cropping it to the modules is how menus stop scanning at lunch rush.',
      28 => 'On a business card, the code should be at least 2 cm across after the margin. On a poster viewed from two metres, go larger. Test under the real lighting. Restaurant yellow bulbs and shopfront glare kill low-contrast codes.',
      29 => 
      array (
        'h2' => 'Pair it with the rest of the stack',
      ),
      30 => 'If the QR points at a page that collects an email, do not force a real inbox for a one-off download. If the landing page needs a password, generate that password in the browser too.',
      31 => 
      array (
        'link' => 
        array (
          'href' => '/temp-mail-guide',
          'text' => 'Use a disposable inbox for one-time signups',
        ),
      ),
      32 => 
      array (
        'link' => 
        array (
          'href' => '/strong-password-guide',
          'text' => 'Generate a strong password in the browser',
        ),
      ),
      33 => 
      array (
        'link' => 
        array (
          'href' => '/barcode-generator',
          'text' => 'Need a 1D barcode for a shelf label instead?',
        ),
      ),
      34 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      35 => 'People search qr code generator because they have a URL and a print deadline. The honest page tells them static beats rented redirects, SVG beats a screenshot, and then hands them the generator. That is the Shehanly pattern: rank for the job, teach the risk, finish the job.',
      36 => 
      array (
        'link' => 
        array (
          'href' => '/qr-generator',
          'text' => 'Create a watermark-free QR code',
        ),
      ),
      37 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Do Shehanly QR codes expire?',
        1 => 'No. They are static. The destination is encoded in the image. The code works as long as that destination still exists.',
      ),
      1 => 
      array (
        0 => 'Can I see how many people scanned my code?',
        1 => 'Not from a static image. Scan counts require a redirect you control. If you need analytics, use your own short domain, not a rented QR dashboard.',
      ),
      2 => 
      array (
        0 => 'Is my URL uploaded?',
        1 => 'No. The Shehanly generator draws the code in your browser. Watch the Network tab while you type. You should not see the payload leave the page.',
      ),
      3 => 
      array (
        0 => 'PNG or SVG for a restaurant menu?',
        1 => 'SVG. Menus get reprinted and resized. A vector file stays sharp. Scan the proof before you send 200 copies to the printer.',
      ),
    ),
  ),
  'temp-mail-guide' => 
  array (
    'slug' => 'temp-mail-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'Temp Mail Guide',
    'published' => '2026-08-31',
    'title' => 'How to Use a Disposable Email Without Leaking Your Real Inbox (2026)',
    'h1' => 'How to use a disposable email without leaking your real inbox',
    'description' => 'A 2026 guide to disposable inboxes: when a 10-minute email is the right move, which sign-ups still demand your real address, and how to receive a verification code without handing a stranger your Gmail.',
    'keywords' => 'disposable email, 10 minute mail, temporary inbox, temp mail privacy, throwaway email address, shehanly temp mail',
    'intro' => 'A free trial, a one-time download, or a newsletter popup should not earn a permanent seat in your real inbox. A disposable address lets you receive the code and walk away. This guide shows when that is the right move, when it is not, and how to do it without leaking the mailbox that actually matters.',
    'body' => 
    array (
      0 => 'Last updated: 31 August 2026. Written for anyone who is tired of spam from a site they used once, and for anyone who has watched a "free tool" ask for an email before it would even open the file.',
      1 => 
      array (
        'h2' => 'What a disposable inbox actually is',
      ),
      2 => 'A temporary email is a mailbox that exists long enough to catch one message. You generate an address, paste it into a form, wait for the verification mail, copy the code, and leave. The address is not yours. It is not a second identity. It is a one-shot inbox with a short clock.',
      3 => 'Most public temp-mail sites expire in ten minutes. Some let you extend while the tab stays open. None of them should be used as a password-reset channel for an account you care about. When the inbox dies, so does your ability to recover that login.',
      4 => 
      array (
        'h2' => 'Why most "free email" landing pages are a bad idea',
      ),
      5 => 'A lot of disposable-mail sites show the inbox in a public stream. Anyone who guesses or refreshes the same address can read the same message. Some wrap ads around the mail body. Some sell the fact that you requested an address for a particular domain. A few require you to solve a captcha on every refresh, which is how they train their own abuse filters on your traffic.',
      6 => 'The other failure mode is sending. If a temp-mail product lets you send mail, it will be used to spam. Serious providers stay receive-only. If a page offers a Compose button next to a 10-minute address, close it.',
      7 => 
      array (
        'h2' => 'The safe pattern: receive the code, never bind the account',
      ),
      8 => 'Use a disposable address when the other side only needs proof that an inbox exists. Do not use it when the other side will later send a password reset, an invoice, a 2FA code, or a legal notice. Those messages have to land somewhere you still control in six months.',
      9 => 'Shehanly generates a receive-only inbox and polls it through a PHP proxy so the upstream mail provider never sees your browser IP. The default window is ten minutes. You can add another ten while the tab is open. There is no send button.',
      10 => 
      array (
        'link' => 
        array (
          'href' => '/temp-mail',
          'text' => 'Open the 10-minute disposable inbox',
        ),
      ),
      11 => 
      array (
        'h2' => 'A 60-second workflow for a one-time signup',
      ),
      12 => 
      array (
        'ul' => 
        array (
          0 => 'Decide first whether you will ever need this account again. If yes, use a real alias you control, not a public temp inbox.',
          1 => 'Open the disposable inbox on shehanly.com. Confirm the URL. Copy the generated address once.',
          2 => 'Paste it into the signup form. Do not reuse that address on a second site.',
          3 => 'Stay on the inbox tab until the message arrives. Most verification mails land in under a minute.',
          4 => 'Copy the code or click the confirm link from the message body. Do not forward the raw mail to your real inbox unless you trust the sender.',
          5 => 'Close the tab when you are done. The address will expire. Treat it as gone.',
        ),
      ),
      13 => 
      array (
        'link' => 
        array (
          'href' => '/temp-mail',
          'text' => 'Generate a disposable address now',
        ),
      ),
      14 => 
      array (
        'h2' => 'When a throwaway address is the wrong tool',
      ),
      15 => 
      array (
        'ul' => 
        array (
          0 => 'Bank, tax, government, health, and employer accounts. Those inboxes have to survive.',
          1 => 'Any service that will email a password reset later. A dead inbox is a locked account.',
          2 => 'Purchases, invoices, and shipping updates. You need a record, not a ten-minute window.',
          3 => 'Accounts you might recover on a new phone. Recovery mail is not optional.',
          4 => 'Anything you would be embarrassed to see on a shared or public inbox stream.',
        ),
      ),
      16 => 'If the site is worth keeping, create a real plus-address or a dedicated alias on a provider you own. Disposable mail is for the form you never want to hear from again.',
      17 => 
      array (
        'h2' => 'What a temp-mail tool must never do',
      ),
      18 => 
      array (
        'ul' => 
        array (
          0 => 'It must not let you send mail. Receive-only keeps the product off spam blocklists and off your conscience.',
          1 => 'It must not publish a live public feed of every incoming message. That turns your verification code into a shared secret.',
          2 => 'It must not ask for your real email as a backup. That defeats the point.',
          3 => 'It must not keep the inbox after you close the tab unless you explicitly extended it.',
          4 => 'It must not expose the upstream API key or your IP to the mail provider if a proxy can hide both.',
        ),
      ),
      19 => 'A fast test: open the tool, start the inbox, watch the Network tab. You should see requests only to the site you opened, not to a third-party mail brand in the browser.',
      20 => 
      array (
        'h2' => 'Verification codes, magic links, and what to copy',
      ),
      21 => 'Most one-time signups send either a six-digit code or a confirm link. Copy the code. For a link, check the domain before you click. A disposable inbox is a magnet for phishing that looks like the brand you just typed.',
      22 => 'If the mail never arrives, the usual causes are a full ten-minute window, a provider that blocks known disposable domains, or a form that silently rejects the address. Some banks and big SaaS products keep a blocklist. That is a signal: they expect a durable inbox, so give them one.',
      23 => 
      array (
        'h2' => 'Pair it with the rest of the privacy stack',
      ),
      24 => 'A throwaway inbox stops the email leak. It does not stop a password leak. Generate the password in the browser, store it in a manager you control, and never reuse it on the throwaway signup.',
      25 => 
      array (
        'link' => 
        array (
          'href' => '/password-generator',
          'text' => 'Generate a strong password in the browser',
        ),
      ),
      26 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      27 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      28 => 'People search disposable email because a form is blocking them and they do not want another newsletter. The honest page tells them when a 10-minute inbox is enough, when it will lock them out later, and then hands them the generator. That is the Shehanly pattern: rank for the job, teach the risk, finish the job.',
      29 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder-guide',
          'text' => 'Decode a JWT in the browser without leaking the token',
        ),
      ),
      30 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'How long does a Shehanly disposable inbox last?',
        1 => 'Ten minutes by default. You can extend it by another ten minutes while the tab stays open. When the window ends, the address is gone.',
      ),
      1 => 
      array (
        0 => 'Can I send mail from the temporary address?',
        1 => 'No. The tool is receive-only on purpose. A public send button turns a privacy utility into a spam cannon.',
      ),
      2 => 
      array (
        0 => 'Should I use temp mail for my main accounts?',
        1 => 'No. Use it for one-time signups you do not plan to recover. Password resets, invoices and 2FA belong in an inbox you still own next year.',
      ),
      3 => 
      array (
        0 => 'Why does the site proxy the mailbox?',
        1 => 'So the upstream mail provider sees the server, not your browser IP, and so no API key is ever shipped to the page.',
      ),
    ),
  ),
  'jwt-decoder-guide' => 
  array (
    'slug' => 'jwt-decoder-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'JWT Decoder Guide',
    'published' => '2026-08-30',
    'title' => 'How to Decode a JWT in Your Browser Without Leaking the Token (2026)',
    'h1' => 'How to decode a JWT in your browser without leaking the token',
    'description' => 'A 2026 guide to inspecting JSON Web Token headers, payloads and expiry dates in your browser. Learn what a decoder should never do, why you must not paste a signing secret, and how to spot an expired session locally.',
    'keywords' => 'jwt decoder online, decode json web token, jwt payload inspector, jwt expiry check, private jwt debugger, shehanly',
    'intro' => 'A JWT is a session in three parts. The moment you paste it into a random debugger, you have handed someone else a live login. This guide shows how to read the header and payload in the tab, check expiry, and keep the signing key off the page.',
    'body' => 
    array (
      0 => 'Last updated: 30 August 2026. Written for developers, testers and anyone who just got a 401 and needs to see what is inside the token without sending it to a stranger.',
      1 => 
      array (
        'h2' => 'What a JWT actually is',
      ),
      2 => 'A JSON Web Token is three Base64URL segments split by dots: header, payload, signature. The first two are readable by anyone who has the string. The third proves the first two were not edited, but only if you already hold the secret or public key. Decoding is not verifying. Those are different jobs.',
      3 => 'The header names the algorithm. The payload carries claims such as sub, iss, aud, iat, nbf and exp. The signature is a blob. If you can read the payload in a decoder, so can anyone who intercepted the token. Treat the whole string like a password that expires.',
      4 => 
      array (
        'h2' => 'Why most online JWT debuggers are a bad idea',
      ),
      5 => 'Plenty of JWT debugger sites look convenient. Some send the token to a server so they can verify it. Some ask you to paste the HMAC secret or a private key into the same form. That is how a support session becomes a stolen session.',
      6 => 'A token pasted into a third-party page can be logged, cached, or replayed against your API until exp hits. A signing secret pasted into the same box is worse: it lets someone mint new tokens, not just read one.',
      7 => 
      array (
        'h2' => 'The safe pattern: decode in the tab, never verify with a secret on a website',
      ),
      8 => 'Shehanly splits the JWT on the client, Base64URL-decodes the header and payload, and renders registered claims as local dates. There is no network request. There is no verify button that asks for a key. If you need to verify a signature, do it in your own backend or a local CLI you control.',
      9 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder',
          'text' => 'Open the browser JWT decoder',
        ),
      ),
      10 => 
      array (
        'h2' => 'A 60-second workflow when an API returns 401',
      ),
      11 => 
      array (
        'ul' => 
        array (
          0 => 'Copy the token from the Authorization header or from localStorage. Do not paste it into Slack, email or a ticket unless it is already revoked.',
          1 => 'Open the decoder on shehanly.com. Confirm the URL. Paste once.',
          2 => 'Read alg and typ in the header. If alg is none, stop. That token is not signed.',
          3 => 'Check exp, iat and nbf as local times. An expired token is the most common 401. A token that is not valid yet means the clock or nbf is the problem.',
          4 => 'Read aud and iss. A token minted for another app will fail even when it is not expired.',
          5 => 'Close the tab. Do not leave a production access token sitting in a browser field on a shared machine.',
        ),
      ),
      12 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder',
          'text' => 'Decode the token locally now',
        ),
      ),
      13 => 
      array (
        'h2' => 'What the payload is allowed to tell you',
      ),
      14 => 
      array (
        'ul' => 
        array (
          0 => 'exp is seconds since epoch. If it is in the past, refresh. Do not keep retrying the same string.',
          1 => 'iat tells you when it was minted. A token issued days ago on a short-lived API is a smell.',
          2 => 'nbf means not before. A future nbf looks like an expiry bug and is often a timezone mistake.',
          3 => 'aud and iss tell you whether this token belongs to this API at all.',
          4 => 'Custom claims can hold roles, tenant ids or email. That is still PII. Do not screenshot it into a public channel.',
        ),
      ),
      15 => 
      array (
        'h2' => 'What a decoder must never do',
      ),
      16 => 
      array (
        'ul' => 
        array (
          0 => 'It must not send the token to a server for pretty printing. Splitting on dots is a local job.',
          1 => 'It must not ask for a signing secret or a private key. Verification does not belong in a public webpage.',
          2 => 'It must not store tokens in localStorage as a history feature unless you asked for it.',
          3 => 'It must not offer to email you the decoded payload. That is a second copy of a live session.',
        ),
      ),
      17 => 'A fast test: open the decoder, watch the Network tab, paste a dummy token. If a request fires with the JWT in the body, close the tab.',
      18 => 
      array (
        'h2' => 'Decode versus verify',
      ),
      19 => 'Decoding answers what this string claims. Verifying answers whether someone you trust signed it. Only verification stops a forged payload. A website that offers both usually wants your secret. Keep verification in your API, your test suite or a local tool.',
      20 => 'If you are debugging an app you own, log the claim set on the server after verification, not the raw token in a public decoder. If you are debugging an app you do not own, you still should not paste a production bearer token into a random site.',
      21 => 
      array (
        'h2' => 'When the token is not the only problem',
      ),
      22 => 'If the payload looks fine and the API still rejects it, the usual causes are a wrong audience, a clock skew larger than the leeway, a rotated signing key, or an Authorization header that lost the Bearer prefix. Formatting the JSON of the payload on the same machine can help you see a typo in a custom claim.',
      23 => 
      array (
        'link' => 
        array (
          'href' => '/json-formatter',
          'text' => 'Format the payload JSON locally',
        ),
      ),
      24 => 
      array (
        'link' => 
        array (
          'href' => '/base64',
          'text' => 'Base64 encode or decode a segment by hand',
        ),
      ),
      25 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      26 => 'People search jwt decoder because a request failed and they need the claims now. The honest page tells them decoding is local, verification is not a website job, and then hands them the inspector. That is the Shehanly pattern: rank for the job, teach the risk, finish the job.',
      27 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      28 => 
      array (
        'link' => 
        array (
          'href' => '/strong-password-guide',
          'text' => 'Generate a strong password in the browser',
        ),
      ),
      29 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Does decoding a JWT verify the signature?',
        1 => 'No. Decoding only reads the header and payload. Verification needs a secret or public key and should happen in software you control, not on a public website.',
      ),
      1 => 
      array (
        0 => 'Is it safe to paste a production access token here?',
        1 => 'The Shehanly decoder never sends the token to a server. A browser extension or a shared computer can still read the page. Prefer a dummy or already-revoked token when you can.',
      ),
      2 => 
      array (
        0 => 'Why does Shehanly refuse to take my signing secret?',
        1 => 'Because a signing secret lets anyone mint new tokens. A public webpage is the wrong place to keep that key.',
      ),
    ),
  ),
  'pdf-to-word-guide' => 
  array (
    'slug' => 'pdf-to-word-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'PDF to Word Guide',
    'published' => '2026-08-29',
    'title' => 'How to Convert a PDF to Word Online Without Leaking the File (2026)',
    'h1' => 'How to convert a PDF to Word online without leaking the file',
    'description' => 'A 2026 guide to converting PDF files to editable Word documents without handing a contract, resume or invoice to a random converter. Learn what a safe proxy does, what to strip first, and when to stay offline.',
    'keywords' => 'pdf to word online safe, convert pdf to docx without signup, private pdf converter, shehanly pdf to word, upload pdf safely 2026',
    'intro' => 'A PDF-to-Word converter is useful until the file is a signed contract, a passport scan or a client report. This guide shows how to convert it without turning a stranger into a second copy holder.',
    'body' => 
    array (
      0 => 'Last updated: 29 August 2026. Written for freelancers, students and small teams who need an editable Word file today and do not want that PDF sitting on someone else\'s disk tomorrow.',
      1 => 
      array (
        'h2' => 'Why this job cannot stay in the tab',
      ),
      2 => 'Hashing, JSON formatting and password generation can run in the browser. Turning a PDF into a real .docx cannot. You need a conversion engine that understands fonts, tables, columns and images. That engine lives on a server. The question is not "do I upload". The question is "who sees the upload, for how long, and what happens after".',
      3 => 'Most free converter sites fail that test. They ask for an account. They keep the file to train a model. They wrap the download in five pop-ups. Or they put a vendor API key in client-side JavaScript, which means any visitor can abuse the key and your file rides along.',
      4 => 
      array (
        'h2' => 'The safe pattern: same-origin proxy, then delete',
      ),
      5 => 'Shehanly converts through a PHP proxy on this domain. Your browser talks only to shehanly.com. The server attaches the conversion secret. The file is processed, the .docx is sent back, and the upload is deleted from the temporary directory. No account. No watermark. No key sitting in the page source.',
      6 => 
      array (
        'link' => 
        array (
          'href' => '/pdf-to-word',
          'text' => 'Open the Shehanly PDF to Word converter',
        ),
      ),
      7 => 
      array (
        'link' => 
        array (
          'href' => '/word-to-pdf',
          'text' => 'Need the other direction? Word to PDF',
        ),
      ),
      8 => 
      array (
        'h2' => 'What to strip before you upload anything',
      ),
      9 => 
      array (
        'ul' => 
        array (
          0 => 'Hidden pages and annexes you do not need in the Word file. Delete them in a local PDF reader first.',
          1 => 'Scans of IDs, signatures and bank letters unless the conversion is the entire point. Redact first if you only need the surrounding text.',
          2 => 'Document properties. Title, author and software tags travel with the file. Clear them locally when the document is sensitive.',
          3 => 'Comments and markup that were never meant for a third party. Flatten or remove them before the upload.',
        ),
      ),
      10 => 'If the PDF is covered by an NDA and you cannot accept even a short-lived server copy, convert it on a machine you control with desktop software. A free web tool is not a vault.',
      11 => 
      array (
        'h2' => 'A 90-second workflow that does not leak extra copies',
      ),
      12 => 
      array (
        'ul' => 
        array (
          0 => 'Open the converter on shehanly.com. Confirm the URL before you drop the file.',
          1 => 'Upload one PDF. Wait for the .docx. Download it immediately.',
          2 => 'Open the Word file locally and check tables, headings and images. Do not leave the result sitting in the browser downloads folder if the laptop is shared.',
          3 => 'Do not email the original PDF and the Word file to yourself on a public inbox. Use your real work account or a local folder.',
          4 => 'If you only needed the text, copy what you need and delete both files from Downloads.',
        ),
      ),
      13 => 
      array (
        'link' => 
        array (
          'href' => '/pdf-to-word',
          'text' => 'Convert the PDF now',
        ),
      ),
      14 => 
      array (
        'h2' => 'What a converter must never do',
      ),
      15 => 
      array (
        'ul' => 
        array (
          0 => 'It must not force a signup before the download. That is a lead magnet, not a tool.',
          1 => 'It must not keep the file "for 24 hours in case you come back". That is a second copy you did not ask for.',
          2 => 'It must not put the vendor API key in JavaScript. Anyone can lift it.',
          3 => 'It must not inject a watermark or a "converted by" footer into a legal document.',
        ),
      ),
      16 => 
      array (
        'h2' => 'When Word is the wrong output',
      ),
      17 => 'If you only need a quote or a paragraph, a full conversion is overkill. Copy the text from a local reader. If you need a clean print copy the other way, go Word to PDF instead of bouncing the file through two converters. If you need a short brief of a long report, summarize a redacted extract rather than uploading the whole pack to an AI box.',
      18 => 
      array (
        'link' => 
        array (
          'href' => '/text-summarizer',
          'text' => 'Summarize a redacted extract',
        ),
      ),
      19 => 
      array (
        'link' => 
        array (
          'href' => '/word-counter',
          'text' => 'Count words on the result locally',
        ),
      ),
      20 => 
      array (
        'h2' => 'Why this post sits next to the tool',
      ),
      21 => 'People search "pdf to word free" because they have a file and a deadline. The honest page tells them the engine cannot run in the tab, shows the proxy and delete policy in plain language, and then hands them the converter. That is the Shehanly bet: rank for the job, teach the risk, finish the job.',
      22 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      23 => 
      array (
        'link' => 
        array (
          'href' => '/strong-password-guide',
          'text' => 'Generate a strong password in the browser',
        ),
      ),
      24 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Does Shehanly keep my PDF after conversion?',
        1 => 'No. Uploads go to a temporary directory, get processed, then get deleted. Treat that as a processing step, not storage. Download the Word file and move on.',
      ),
      1 => 
      array (
        0 => 'Will tables and fonts survive the conversion?',
        1 => 'Most layout, tables and common fonts come through. Complex scanned pages and unusual encodings can still slip. Open the .docx and check the first two pages before you send it to anyone.',
      ),
      2 => 
      array (
        0 => 'Is a web converter safe for a signed contract?',
        1 => 'Only if you accept a short-lived server copy during processing. If the contract cannot leave a machine you control, use desktop software instead.',
      ),
    ),
  ),
  'strong-password-guide' => 
  array (
    'slug' => 'strong-password-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'Strong Password Guide',
    'published' => '2026-08-27',
    'title' => 'How to Generate a Strong Password in Your Browser (2026 Guide)',
    'h1' => 'How to generate a strong password in your browser',
    'description' => 'A 2026 guide to creating strong random passwords and passphrases in your browser with crypto.getRandomValues. Learn entropy targets, what to avoid, and how to keep generated secrets off the network.',
    'keywords' => 'strong password generator, random password 2026, passphrase generator, password entropy, browser password generator, shehanly',
    'intro' => 'A password is only as strong as the randomness that built it and the place it was generated. This guide shows how to create one in the tab, score it in bits, and store it without leaking it to a random website.',
    'body' => 
    array (
      0 => 'Last updated: 27 August 2026. Written for anyone who still types passwords by hand, reuses one favourite, or pastes secrets into an online generator they do not control.',
      1 => 
      array (
        'h2' => 'The only two jobs a password has',
      ),
      2 => 'It has to be unpredictable. It has to stay secret. Everything else is theatre. A 16-character string of keyboard walks looks long and still falls in minutes. A 4-word passphrase from a tiny word list looks friendly and still collides. Strength is measured in entropy, not vibes.',
      3 => 'Shehanly generates passwords with crypto.getRandomValues, the browser CSPRNG. There is no Math.random, no server log, and no network request. You copy once and leave.',
      4 => 
      array (
        'link' => 
        array (
          'href' => '/password-generator',
          'text' => 'Open the browser password generator',
        ),
      ),
      5 => 
      array (
        'h2' => 'How much entropy is enough in 2026',
      ),
      6 => 
      array (
        'ul' => 
        array (
          0 => 'Everyday accounts with multi-factor authentication: aim for 75 bits or more.',
          1 => 'Email, banking, exchanges and the password manager master secret: aim for 100 bits or more.',
          2 => 'A 16-character password from mixed upper, lower, digits and symbols is roughly 95 to 105 bits if the generator is honest.',
          3 => 'A 6-word diceware-style passphrase from a 7776-word list is about 77 bits. Add a seventh word if that is your vault key.',
        ),
      ),
      7 => 'If a site still caps you at 12 characters, turn on a unique password plus MFA and accept that the site is the weak point, not your generator.',
      8 => 
      array (
        'h2' => 'Character passwords versus passphrases',
      ),
      9 => 'Use a character password when the site will store it behind a proper hash and you will keep it in a manager. Use a passphrase when a human has to type it on a phone, a TV, or a locked-down kiosk. Do not mix the two badly: "Summer2026!" is neither random nor memorable. It is a pattern attackers already try.',
      10 => 'Good passphrase style is six or seven unrelated words with a separator you choose once. Bad passphrase style is a quote, a lyric, or three words about your dog.',
      11 => 
      array (
        'h2' => 'What a generator must never do',
      ),
      12 => 
      array (
        'ul' => 
        array (
          0 => 'It must not send the result to a server "for scoring". Entropy can be counted locally.',
          1 => 'It must not use Math.random. That is not a cryptographic source.',
          2 => 'It must not keep a history of generated values in localStorage unless you asked for it.',
          3 => 'It must not offer to email you the password. That is how inboxes become vaults for attackers.',
        ),
      ),
      13 => 'A fast test: open the generator, disconnect the network or watch the Network tab, and generate again. If a request fires with your secret in the payload, close the tab.',
      14 => 
      array (
        'h2' => 'A 90-second workflow that actually sticks',
      ),
      15 => 
      array (
        'ul' => 
        array (
          0 => 'Open a client-side generator. Set length to 20 or pick a 6-word passphrase.',
          1 => 'Copy once. Paste into the password manager or the signup field. Do not paste it into chat, notes apps that sync, or an email draft.',
          2 => 'Turn on MFA on the account before you close the tab.',
          3 => 'If the site emails you the password you just set, change it. That site stores secrets in the clear or close to it.',
          4 => 'Never reuse the same string on a second site. Reuse is how one leak becomes five logins.',
        ),
      ),
      16 => 
      array (
        'link' => 
        array (
          'href' => '/password-generator',
          'text' => 'Generate the password locally now',
        ),
      ),
      17 => 
      array (
        'h2' => 'Where people still get burned',
      ),
      18 => 'Browser extensions can read a page even when the page itself never uploads data. Keep the extension list short. Public computers and "free VPN" apps are not a place to generate a master password. Screenshots of a password are just a password in a photo library. Recovery codes from banks and exchanges deserve the same treatment as the password itself.',
      19 => 'If you need a throwaway inbox for a signup you do not trust, use a disposable address instead of burning your real one, then store the real unique password in the manager.',
      20 => 
      array (
        'link' => 
        array (
          'href' => '/temp-mail',
          'text' => 'Open a 10-minute disposable inbox',
        ),
      ),
      21 => 
      array (
        'h2' => 'Why this belongs next to the tool',
      ),
      22 => 'People search for a free password generator, click the first result, and hope. The honest version is a page that tells you the entropy target, refuses to phone home, and then hands you the generator. That is the Shehanly pattern for every utility on the site.',
      23 => 
      array (
        'link' => 
        array (
          'href' => '/private-online-tools-guide',
          'text' => 'How to use free online tools without giving away your data',
        ),
      ),
      24 => 
      array (
        'link' => 
        array (
          'href' => '/education-guides',
          'text' => 'Read the Education Guides',
        ),
      ),
      25 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Is a long passphrase better than a short random password?',
        1 => 'Not automatically. Compare entropy, not character count. A 6-word diceware passphrase and a 16-character mixed password can be in the same strength band if both are generated randomly.',
      ),
      1 => 
      array (
        0 => 'Should I change every password every 90 days?',
        1 => 'No. Change it when there is a breach, a reuse problem, or a suspected leak. Forced rotation usually produces weaker patterns.',
      ),
      2 => 
      array (
        0 => 'Does Shehanly store generated passwords?',
        1 => 'No. The generator runs in the browser and does not send the value to the server.',
      ),
    ),
  ),
  'private-online-tools-guide' => 
  array (
    'slug' => 'private-online-tools-guide',
    'category' => 'Guides',
    'type' => 'page',
    'nav' => 'Private Tools Guide',
    'published' => '2026-08-26',
    'title' => 'How to Use Free Online Tools Without Giving Away Your Data (2026)',
    'h1' => 'How to use free online tools without giving away your data',
    'description' => 'A practical 2026 guide to using free converters, generators and developer tools without uploading private files to random websites. Learn what should stay in your browser and what is safe to proxy.',
    'keywords' => 'private online tools, safe pdf converter, client side tools, do not upload files, browser based hash generator, shehanly',
    'intro' => 'Most free tool sites look helpful until you paste a contract, a password list or a customer export into a box that phones home. This guide shows you how to keep the useful part and drop the leak.',
    'body' => 
    array (
      0 => 'Last updated: 26 August 2026. Written for students, freelancers and small teams who actually use these tools at work.',
      1 => 
      array (
        'h2' => 'The rule that saves you',
      ),
      2 => 'If a job can be done inside the browser tab, it should stay there. Encoding, hashing, JSON formatting, QR codes, barcodes, password generation, JWT inspection and URL escaping do not need a server. The moment a site uploads that input, you have given a stranger a copy of the thing you were trying to fix.',
      3 => 'Shehanly is built on that split: most tools never make a network request with your payload. Six tools that cannot run locally, such as document conversion, temporary email, DNS lookup and the AI helpers, go through a PHP proxy on this domain so a vendor API key never sits in client-side JavaScript.',
      4 => 
      array (
        'h2' => 'What should never leave your machine',
      ),
      5 => 
      array (
        'ul' => 
        array (
          0 => 'Passwords, recovery codes and API keys. Generate them locally, copy them once, store them in a password manager.',
          1 => 'Source code and JWT access tokens. Decode them in the tab. Never paste a signing secret into a website.',
          2 => 'Customer exports, invoices and anything covered by an NDA. Format JSON or count words offline.',
          3 => 'Hashes you are computing for integrity checks. Hashing is a local job.',
        ),
      ),
      6 => 
      array (
        'link' => 
        array (
          'href' => '/password-generator',
          'text' => 'Open the local password generator',
        ),
      ),
      7 => 
      array (
        'link' => 
        array (
          'href' => '/hash-generator',
          'text' => 'Open the browser hash generator',
        ),
      ),
      8 => 
      array (
        'link' => 
        array (
          'href' => '/jwt-decoder',
          'text' => 'Open the JWT decoder',
        ),
      ),
      9 => 
      array (
        'link' => 
        array (
          'href' => '/json-formatter',
          'text' => 'Open the JSON formatter',
        ),
      ),
      10 => 
      array (
        'h2' => 'When a server is actually required',
      ),
      11 => 'Some jobs cannot run in a locked-down browser. Turning a PDF into an editable Word file needs a conversion engine. Looking up public DNS records from outside your ISP cache needs a resolver. A disposable inbox needs a mail server. An AI summary needs a model.',
      12 => 'The safe pattern is a same-origin proxy: your browser talks only to shehanly.com, the server attaches the secret, the file is deleted after the job, and the vendor never sees your raw browser origin mixed with an exposed key.',
      13 => 
      array (
        'link' => 
        array (
          'href' => '/pdf-to-word',
          'text' => 'Convert a PDF to Word through the Shehanly proxy',
        ),
      ),
      14 => 
      array (
        'link' => 
        array (
          'href' => '/temp-mail',
          'text' => 'Open a 10-minute disposable inbox',
        ),
      ),
      15 => 
      array (
        'h2' => 'A 60-second checklist before you paste anything',
      ),
      16 => 
      array (
        'ul' => 
        array (
          0 => 'Read the URL. If it is not the site you think it is, stop.',
          1 => 'Check whether the tool works with the network tab closed or airplane mode on. If it still works, it is client-side.',
          2 => 'Never paste production secrets into an AI box. Redact first.',
          3 => 'For conversions, strip metadata you do not want travelling with the file.',
          4 => 'Prefer tools that state a delete-after-processing policy in plain language.',
        ),
      ),
      17 => 
      array (
        'h2' => 'Why this matters for SEO and for trust',
      ),
      18 => 'People search for free converters and generators every day. They bounce when the page screams for an account or hides the download behind five pop-ups. A tool that stays fast, labelled and honest wins the click and the return visit. That is the entire Shehanly bet.',
      19 => 'If you want the longer software and awareness notes, the Education Guides page covers Excel, Word, PowerPoint and defensive OSINT literacy with no exploit content.',
      20 => 
      array (
        'link' => 
        array (
          'href' => '/education-guides',
          'text' => 'Read the Education Guides',
        ),
      ),
      21 => 
      array (
        'link' => 
        array (
          'href' => '/blog',
          'text' => 'Back to the blog index',
        ),
      ),
    ),
    'faq' => 
    array (
      0 => 
      array (
        0 => 'Is client-side processing really private?',
        1 => 'Your input never leaves the tab for those tools. A malicious browser extension can still read the page, so keep your extensions tight.',
      ),
      1 => 
      array (
        0 => 'Does Shehanly store converted files?',
        1 => 'Uploads go to a temporary directory, get processed, then get deleted. Do not treat that as a vault. Download the result and move on.',
      ),
      2 => 
      array (
        0 => 'Can I use these tools on a work laptop?',
        1 => 'Yes. They are normal web pages. Client-side tools also work when the corporate proxy is flaky because they do not need a vendor round trip.',
      ),
    ),
  ),
);
