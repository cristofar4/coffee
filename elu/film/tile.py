# contact sheet with film times on it: tile.py out.jpg columns width files...
import sys, os
from PIL import Image, ImageDraw
o, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); F = sys.argv[4:]; I = [Image.open(f).convert('RGB') for f in F]; h = round(w * I[0].height / I[0].width); S = Image.new('RGB', (c * w + (c - 1) * 4, ((len(I) + c - 1) // c) * (h + 4) - 4), (90, 90, 90)); d = ImageDraw.Draw(S)
for k, (f, i) in enumerate(zip(F, I)):
    x, y = (k % c) * (w + 4), (k // c) * (h + 4); S.paste(i.resize((w, h), Image.LANCZOS), (x, y)); n = int(os.path.basename(f)[:5]); d.text((x + 5, y + 4), f'{n}  {n / 30:.2f}s', fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
S.save(o, quality=88)
