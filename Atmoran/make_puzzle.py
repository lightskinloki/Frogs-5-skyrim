#!/usr/bin/env python3
"""Make a print-ready Atmoran puzzle handout for Frank's FROGS 5 Skyrim table.

Usage:
  python3 make_puzzle.py "TEXT TO CARVE" [--title "TITLE"] [--out name] [--key]

Writes <out>.png (US Letter, 300 dpi, stone carving, no key) and,
with --key, <out>-answer-key.png (GM only, plain text + Atmoran).
Glyphs come from dist/Atmoran-Regular.ttf — Frank's exact puzzle symbols.
"""
import argparse, textwrap
from PIL import Image, ImageDraw, ImageFont

FONT = "dist/Atmoran-Regular.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
W, H = 2550, 3300  # Letter @300dpi

def fit(draw, text, path, max_w, start):
    size = start
    while size > 40:
        f = ImageFont.truetype(path, size)
        if draw.textlength(text, font=f) <= max_w:
            return f
        size -= 10
    return ImageFont.truetype(path, 40)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("text")
    ap.add_argument("--title", default="")
    ap.add_argument("--out", default="dist/puzzle")
    ap.add_argument("--key", action="store_true")
    a = ap.parse_args()
    text = a.text.upper()

    img = Image.new("RGB", (W, H), (108, 108, 112))
    d = ImageDraw.Draw(img)
    # stone noise + border
    import random
    random.seed(7)
    for _ in range(9000):
        x, y = random.randrange(W), random.randrange(H)
        g = random.randrange(88, 132)
        d.point((x, y), fill=(g, g, g + 4))
    d.rectangle([90, 90, W - 90, H - 90], outline=(60, 60, 64), width=10)
    d.rectangle([130, 130, W - 130, H - 130], outline=(150, 150, 155), width=4)

    y = 330
    if a.title:
        tf = fit(d, a.title.upper(), FONT, W - 500, 200)
        d.text((W // 2 + 5, y + 6), a.title.upper(), fill=(185, 190, 196), font=tf, anchor="ma")
        d.text((W // 2, y), a.title.upper(), fill=(16, 16, 18), font=tf, anchor="ma")
        y += 430

    lines = []
    for para in text.split("\n"):
        lines += textwrap.wrap(para, width=14) or [""]
    for line in lines:
        f = fit(d, line, FONT, W - 480, 300)
        d.text((W // 2 + 6, y + 7), line, fill=(188, 193, 199), font=f, anchor="ma")
        d.text((W // 2, y), line, fill=(14, 14, 16), font=f, anchor="ma")
        y += int(f.size * 1.45)

    img.save(a.out + ".png", dpi=(300, 300))
    print("wrote", a.out + ".png")

    if a.key:
        k = Image.new("RGB", (W, H), (246, 242, 232))
        kd = ImageDraw.Draw(k)
        tf = ImageFont.truetype(SERIF, 110)
        kd.text((W // 2, 260), "GM ANSWER KEY", fill=(40, 32, 24), font=tf, anchor="ma")
        if a.title:
            kd.text((W // 2, 430), a.title, fill=(90, 78, 62),
                    font=ImageFont.truetype(SANS, 72), anchor="ma")
        y = 700
        pf = ImageFont.truetype(SANS, 84)
        for line in textwrap.wrap(text, width=34):
            kd.text((W // 2, y), line, fill=(25, 20, 15), font=pf, anchor="ma")
            y += 130
        k.save(a.out + "-answer-key.png", dpi=(300, 300))
        print("wrote", a.out + "-answer-key.png")

if __name__ == "__main__":
    main()
