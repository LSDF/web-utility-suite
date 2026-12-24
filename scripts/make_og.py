"""Generate 1200x630 Open Graph images for every route.
Usage: php -r '...' | python3 scripts/make_og.py   (see README)"""
import json, sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont
# Archivo as a TTF: pip install fonttools brotli, then convert assets/fonts/archivo-latin.woff2 to /tmp/archivo.ttf
def face(size, wght, wdth):
    f = ImageFont.truetype('/tmp/archivo.ttf', size)
    ax = [a['name'].decode() if isinstance(a['name'], bytes) else a['name'] for a in f.get_variation_axes()]
    f.set_variation_by_axes([wght if 'eight' in a else wdth for a in ax]); return f
wide = lambda s: face(s, 760, 116)
body = lambda s: face(s, 500, 100)
routes = json.load(sys.stdin)
out = sys.argv[1]
W, H = 1200, 630
STEEL, TAPE, INK = '#0b4241', '#ffcb1f', '#10201e'
def tape(d, x0, x1, y, h):
    d.rectangle((x0, y, x1, y + h), fill=TAPE)
    for n, x in enumerate(range(x0, x1, 10)):
        d.line((x, y, x, y + (h * .7 if n % 10 == 0 else h * .48 if n % 5 == 0 else h * .28)), fill=INK, width=3 if n % 10 == 0 else 1)
for r in routes:
    im = Image.new('RGB', (W, H), STEEL); d = ImageDraw.Draw(im)
    for y in range(30, H, 44):
        for x in range(30, W, 44): d.ellipse((x - 3, y - 3, x + 3, y + 3), fill='#073030')
    d.rounded_rectangle((72, 60, 140, 128), 8, fill=TAPE); d.text((106, 92), 'SH', font=wide(30), fill=INK, anchor='mm')
    d.text((160, 95), 'Shehanly', font=wide(36), fill='white', anchor='lm')
    size = 80
    while True:
        lines = textwrap.wrap(r['h1'], width=int(1056 / (size * 0.6)))
        if len(lines) <= 3 or size <= 50: break
        size -= 4
    lines = lines[:4]; y = 330 - int(len(lines) * size * .54)
    for ln in lines: d.text((72, y), ln, font=wide(size), fill='white'); y += int(size * 1.08)
    d.text((72, H - 92), 'Free, no sign-up. shehanly.com' if not r.get('published') else 'A plain guide from shehanly.com', font=body(30), fill='#cfe2df', anchor='lm')
    tape(d, 0, W, H - 44, 44)
    im.quantize(64, dither=Image.Dither.NONE).save(os.path.join(out, (r['slug'] or 'home') + '.png'), optimize=True)
print(len(routes), 'images')
