#!/usr/bin/env python3
"""Render a lore book (plain text) entirely in Frank's Atmoran font.
Usage: python3 make_lore_book.py input.txt --title "TITLE" --out dist/name [--pages N]
Writes <out>.pdf (Letter) + <out>-page1.png preview. Text is Frank's, unchanged;
only letters render as Atmoran glyphs (font has no digits, so digits are spelled
out only if --spell-digits, else dropped to spaces)."""
import argparse, re, random
from PIL import Image, ImageDraw, ImageFont

W, H = 1700, 2200
WORDS = ["ZERO","ONE","TWO","THREE","FOUR","FIVE","SIX","SEVEN","EIGHT","NINE"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input"); ap.add_argument("--title", default="")
    ap.add_argument("--out", default="dist/lore-book"); ap.add_argument("--pages", type=int, default=0)
    a = ap.parse_args()
    text = open(a.input, encoding="utf-8-sig", errors="ignore").read()
    text = re.sub(r"_+", " ", text)
    text = "".join(WORDS[int(c)] + " " if c.isdigit() else c for c in text)
    text = re.sub(r"[^A-Za-z\s\.,'\-\?!:;]", " ", text).upper()

    font = ImageFont.truetype("dist/Atmoran-Regular.ttf", 54)
    tfont = ImageFont.truetype("dist/Atmoran-Regular.ttf", 92)
    pages, lines = [], []
    # wrap by pixel width
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    maxw = W - 300
    for para in text.split("\n"):
        para = para.strip()
        if not para:
            lines.append(""); continue
        cur = ""
        for word in para.split():
            trial = (cur + " " + word).strip()
            if probe.textlength(trial, font=font) <= maxw:
                cur = trial
            else:
                lines.append(cur); cur = word
        if cur: lines.append(cur)
    per = 26
    chunks = [lines[i:i+per] for i in range(0, len(lines), per)]
    if a.pages: chunks = chunks[:a.pages]
    random.seed(11)
    for pi, chunk in enumerate(chunks):
        img = Image.new("RGB", (W, H), (232, 222, 198))
        d = ImageDraw.Draw(img)
        for _ in range(5000):
            x, y = random.randrange(W), random.randrange(H)
            g = random.randrange(205, 240)
            d.point((x, y), fill=(g, g-12, g-42))
        d.rectangle([60, 60, W-60, H-60], outline=(120, 96, 64), width=5)
        y = 150
        if pi == 0 and a.title:
            # title wrapped, centered
            cur = ""
            for word in a.title.upper().split():
                t = (cur + " " + word).strip()
                if probe.textlength(t, font=tfont) <= maxw: cur = t
                else:
                    d.text((W//2, y), cur, fill=(38, 28, 18), font=tfont, anchor="ma"); y += 130; cur = word
            if cur:
                d.text((W//2, y), cur, fill=(38, 28, 18), font=tfont, anchor="ma"); y += 190
        for line in chunk:
            if line:
                d.text((W//2, y), line, fill=(34, 26, 18), font=font, anchor="ma")
            y += 72
            if y > H - 160: break
        pages.append(img)
    pages[0].save(a.out + ".pdf", save_all=True, append_images=pages[1:], resolution=200)
    pages[0].save(a.out + "-page1.png")
    print(f"wrote {a.out}.pdf ({len(pages)} pages) and {a.out}-page1.png")

if __name__ == "__main__":
    main()
