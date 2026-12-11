"""Generate 1200x630 Open Graph images for every route.
Usage: php -r '...' | python3 scripts/make_og.py   (see README)"""
import json, sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/opentype/inter/'
bold = lambda s: ImageFont.truetype(F + 'Inter-ExtraBold.otf', s)
semi = lambda s: ImageFont.truetype(F + 'Inter-SemiBold.otf', s)
reg = lambda s: ImageFont.truetype(F + 'Inter-Medium.otf', s)
routes = json.load(sys.stdin)
out = sys.argv[1]
W, H = 1200, 630
for r in routes:
    im = Image.new('RGB', (W, H), '#0b1220')
    d = ImageDraw.Draw(im)
    # soft brand glow
    glow = Image.new('L', (W, H), 0); g = ImageDraw.Draw(glow)
    g.ellipse((720, -260, 1460, 480), fill=90)
    from PIL import ImageFilter
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    im.paste(Image.new('RGB', (W, H), '#2c56c9'), (0, 0), glow)
    d = ImageDraw.Draw(im)
    # logo
    d.rounded_rectangle((72, 64, 136, 128), 16, fill='#2c56c9')
    d.text((104, 96), 'SH', font=bold(28), fill='white', anchor='mm')
    d.text((156, 96), 'Shehanly', font=bold(34), fill='white', anchor='lm')
    cat = (r.get('category') or ('Guide' if r.get('published') else 'Free online tools')).upper()
    d.text((72, 200), cat, font=semi(26), fill='#8bb0ff')
    title = r['h1']
    size = 68
    while True:
        lines = textwrap.wrap(title, width=int(1050 / (size * 0.52)))
        if len(lines) <= 3 or size <= 46: break
        size -= 4
    y = 250
    for ln in lines[:3]:
        d.text((72, y), ln, font=bold(size), fill='white'); y += int(size * 1.18)
    foot = 'Free  ·  No sign-up  ·  shehanly.com'
    d.text((72, H - 72), foot, font=reg(26), fill='#94a3b8', anchor='lm')
    d.rectangle((0, H - 8, W, H), fill='#2c56c9')
    name = (r['slug'] or 'home') + '.png'
    im.save(os.path.join(out, name), optimize=False)
print(len(routes), 'images')
