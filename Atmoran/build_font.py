#!/usr/bin/env python3
"""Build Frank's Atmoran replacement-alphabet font.
v2 (2026-12-29): Frank's correction — v1 was too round and soft. Hard language
chiseled into stone, after the Dovahzul word-wall carvings: every stroke is a
tapered claw-wedge (wide head, sharp tail), curves become angles, dots become
small wedges. Glyph topology still follows Frank's notebook sheet.
Coordinates: units-per-em 1000, baseline y=0, main stem top ~680.
"""
import math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dist")
os.makedirs(OUT, exist_ok=True)

# ---- claw-stroke primitives (each returns a list of strokes; a stroke is a point list) ----
def arch(x, top=680, bottom=0):
    """Angular hooked stem: diagonal slash into the top, then a straight stem down."""
    return [[(x-155, top-115), (x-100, top-18), (x+6, top+4)], [(x, top), (x-8, bottom)]]

def paren(x, top=660, bottom=30):
    """Angular left bracket: two diagonals meeting at a left point."""
    mid = (top + bottom) // 2
    return [[(x+78, top), (x, mid)], [(x, mid), (x+78, bottom)]]

def jhook(x, top=660, bottom=40):
    return [[(x, top), (x-2, bottom+150), (x-55, bottom+45), (x-150, bottom+70)]]

def tick(x, y):
    return [([(x, y), (x+48, y-140)], 120)]

def dot(x, y):
    return [([(x, y), (x+16, y-100)], 150)]

def comma(x, y):
    return [([(x, y), (x-32, y-72), (x-78, y-125)], 125)]

def check(x, top=430, bottom=40, w=235):
    return [[(x, top), (x+w*0.45, bottom)], [(x+w*0.45, bottom), (x+w, top-25)]]

def stem(x, top=640, bottom=0):
    return [[(x, top), (x-5, bottom)]]

def join(*groups):
    out = []
    for g in groups:
        out.extend(g)
    return out

# ---- glyph definitions: letter -> list of claw strokes ----
SM = 74  # sleeker claw-wedge width for small secondary hooks/ticks/dishes/bars

G = {
    'A': [
        [(80, 585), (160, 665), (250, 675), (295, 560), (305, 340), (295, 45)],
        ([(425, 670), (425, 455)], SM),
        [(540, 660), (635, 675), (655, 565), (645, 0)],
    ],
    'B': [
        [(235, 665), (135, 615), (95, 465), (80, 260), (95, 25)],
        ([(380, 640), (495, 630), (500, 425)], SM),
        ([(380, 300), (495, 290), (500, 75)], SM),
    ],
    'C': [
        [(335, 645), (185, 605), (115, 445), (80, 230), (95, 75), (165, 20)],
    ],
    'D': [
        [(115, 630), (95, 335), (80, 55)],
        [(335, 635), (460, 620), (510, 445), (500, 225), (415, 35)],
    ],
    'E': [
        [(80, 620), (210, 635), (255, 505), (240, 250), (170, 20)],
        ([(410, 655), (535, 630), (550, 400)], SM),
        ([(385, 345), (585, 335)], SM),
        ([(420, 335), (505, 250), (500, 135), (420, 75)], SM),
    ],
    'F': [
        [(80, 645), (220, 650), (240, 515), (215, 250), (195, 0)],
        ([(400, 645), (520, 625), (525, 415)], SM),
        ([(395, 305), (515, 285), (520, 65)], SM),
    ],
    'G': [
        [(270, 655), (135, 665), (115, 510), (100, 260), (80, 20)],
        ([(350, 445), (570, 465)], SM),
        ([(455, 455), (470, 280), (490, 110)], SM),
    ],
    'H': [
        [(80, 645), (200, 655), (205, 455), (185, 0)],
        ([(330, 455), (430, 445), (440, 255)], SM),
        [(565, 655), (685, 665), (680, 440), (665, 0)],
    ],
    'I': [
        ([(80, 660), (195, 665), (190, 470)], SM),
        [(335, 655), (455, 635), (480, 455), (465, 0)],
        ([(590, 295), (705, 285), (695, 85)], SM),
    ],
    'J': [
        [(255, 615), (150, 570), (100, 430), (85, 220), (80, 20)],
        ([(420, 675), (545, 650), (520, 455)], SM),
    ],
    'K': [
        [(80, 625), (220, 635), (240, 480), (235, 0)],
        ([(545, 655), (440, 625), (405, 520), (410, 415)], SM),
        ([(405, 315), (520, 295), (540, 160), (535, 15)], SM),
    ],
    'L': [
        [(80, 635), (220, 640), (240, 470), (210, 0)],
        ([(395, 295), (515, 285), (510, 55)], SM),
    ],
    'M': [
        [(195, 640), (115, 600), (85, 430), (85, 180), (115, 20)],
        ([(325, 630), (425, 620), (435, 420)], SM),
        [(570, 640), (695, 650), (705, 470), (695, 0)],
    ],
    'N': [
        [(80, 635), (215, 625), (255, 450), (285, 0)],
        ([(430, 365), (480, 105)], 88),
        [(475, 105), (595, 240), (685, 460), (720, 650)],
    ],
    'O': [
        [(230, 635), (130, 585), (85, 420), (85, 200), (125, 15)],
        [(575, 645), (585, 410), (565, 185), (485, 75), (330, 75)],
    ],
    'P': [
        [(80, 630), (200, 600), (220, 420), (195, 200), (160, 20)],
        ([(380, 665), (500, 650), (505, 435)], SM),
    ],
    'Q': [
        [(215, 630), (125, 575), (85, 405), (85, 190), (115, 25)],
        [(580, 650), (565, 430), (500, 215), (385, 95), (285, 115)],
        ([(645, 280), (705, 215), (725, 105), (725, 0)], SM),
    ],
    'R': [
        [(80, 610), (185, 615), (215, 470), (215, 200), (195, 0)],
        ([(385, 655), (585, 645)], SM),
        ([(420, 645), (505, 560), (500, 445), (420, 385)], SM),
        [(395, 315), (525, 190), (660, 55)],
    ],
    'S': [
        ([(275, 665), (165, 635), (95, 545), (90, 415)], SM),
        ([(215, 340), (315, 300), (345, 180), (315, 20)], SM),
    ],
    'T': [
        ([(80, 650), (195, 645), (195, 450)], SM),
        [(335, 620), (445, 610), (460, 430), (440, 0)],
        ([(595, 685), (710, 685), (690, 475)], SM),
    ],
    'U': [
        [(125, 640), (90, 430), (95, 230), (160, 105), (245, 60)],
        [(365, 75), (465, 130), (550, 325), (605, 640)],
    ],
    'V': [
        [(105, 585), (95, 340), (90, 110)],
        ([(90, 110), (225, 195), (325, 260)], 88),
        ([(505, 680), (455, 540), (425, 445)], SM),
    ],
    'W': [
        [(110, 610), (85, 310), (125, 85)],
        ([(125, 85), (245, 190), (355, 325)], 88),
        ([(465, 335), (540, 355), (575, 250), (580, 115)], SM),
        ([(745, 355), (780, 105)], 88),
        [(775, 105), (890, 290), (1005, 640)],
    ],
    'X': [
        ([(85, 300), (195, 250), (135, 85)], SM),
        [(90, 610), (205, 625), (335, 480), (415, 250), (435, 35)],
        ([(565, 650), (665, 675), (655, 465)], SM),
    ],
    'Y': [
        ([(80, 635), (195, 625), (205, 450)], SM),
        [(565, 625), (495, 675), (385, 510), (250, 275), (145, 20)],
    ],
    'Z': [
        ([(85, 675), (105, 570), (205, 550), (300, 585)], SM),
        [(460, 665), (565, 655), (545, 520), (445, 345), (275, 115)],
        ([(530, 195), (520, 120), (630, 105), (745, 145)], SM),
    ],
}

for _ch in list(G):
    _pts = lambda _s: _s[0] if isinstance(_s, tuple) else _s
    _minx = min(x for _s in G[_ch] for x, y in _pts(_s))
    G[_ch] = [([(x - _minx + 80, y) for x, y in _s[0]], _s[1]) if isinstance(_s, tuple)
              else [(x - _minx + 80, y) for x, y in _s] for _s in G[_ch]]

# utility punctuation (added for game text; NOT from Frank's sheet)
PUNCT = {
    'space': [], 'period': dot(150, 75), 'comma': comma(195, 155),
    'apostrophe': tick(150, 690), 'hyphen': [[(90, 325), (340, 325)]],
    'question': [[(145, 565), (250, 665)], [(250, 665), (365, 600)], [(365, 600), (255, 370)],
                 [(255, 370), (255, 255)]] + dot(255, 100),
    'exclam': stem(205, 690, 255) + dot(205, 100),
    'colon': dot(185, 525) + dot(185, 195),
    'semicolon': dot(195, 525) + comma(215, 195),
}
PUNCT_CMAP = {' ': 'space', '.': 'period', ',': 'comma', "'": 'apostrophe', '-': 'hyphen',
              '?': 'question', '!': 'exclam', ':': 'colon', ';': 'semicolon'}

# ---- claw stroke -> tapered wedge polygon ----
def stroke_polygon(pts, width=104):
    # resample the polyline so the taper is smooth along its length
    segs = []
    total = 0.0
    for a, b in zip(pts, pts[1:]):
        ln = math.hypot(b[0]-a[0], b[1]-a[1]); segs.append((a, b, ln)); total += ln
    line, dist = [], 0.0
    for a, b, ln in segs:
        steps = max(2, int(ln / 28))
        for i in range(steps):
            t = i / steps
            line.append(((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t), (dist + ln*t) / total))
        dist += ln
    line.append((pts[-1], 1.0))
    left, right = [], []
    for i, ((x, y), s) in enumerate(line):
        a = line[max(0, i-1)][0]; b = line[min(len(line)-1, i+1)][0]
        dx, dy = b[0]-a[0], b[1]-a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy/n, dx/n
        # claw profile: quick swell from a near-point head, long taper to a sharp tail
        r = (width/2) * min(1.0, 0.58 + s*2.4) * (1.0 - s) ** 0.5
        r = max(r, 0.6)
        left.append((x+nx*r, y+ny*r)); right.append((x-nx*r, y-ny*r))
    poly = left + right[::-1]
    return [(round(x), round(y)) for x, y in poly]

def make_glyph(strokes):
    pen = TTGlyphPen(None)
    for s in strokes:
        if isinstance(s, tuple):
            poly = stroke_polygon(s[0], width=s[1])
        else:
            poly = stroke_polygon(s)
        pen.moveTo(poly[0])
        for p in poly[1:]:
            pen.lineTo(p)
        pen.closePath()
    return pen.glyph()

def advance(strokes):
    if not strokes:
        return 320
    xs = [x for s in strokes for x, y in (s[0] if isinstance(s, tuple) else s)]
    return int(max(xs) + 125)

# ---- assemble font ----
all_glyphs = dict(G); all_glyphs.update(PUNCT)
order = ['.notdef'] + list(all_glyphs.keys())
cmap = {}
for ch in G:
    cmap[ord(ch)] = ch
    cmap[ord(ch.lower())] = ch
for ch, name in PUNCT_CMAP.items():
    cmap[ord(ch)] = name

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(cmap)
glyphs = {'.notdef': make_glyph([[(90, 0), (90, 680)], [(90, 680), (430, 680)],
                                 [(430, 680), (430, 0)], [(430, 0), (90, 0)]])}
metrics = {'.notdef': (560, 60)}
for name, strokes in all_glyphs.items():
    glyphs[name] = make_glyph(strokes)
    xs = [x for s in strokes for x, y in (s[0] if isinstance(s, tuple) else s)]
    metrics[name] = (advance(strokes), int(min(xs)-38) if xs else 0)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=830, descent=-220)
fb.setupNameTable({
    'familyName': 'Atmoran', 'styleName': 'Regular',
    'uniqueFontIdentifier': 'Atmoran Regular 2.0 (Frank Brown)',
    'fullName': 'Atmoran Regular', 'psName': 'Atmoran-Regular',
    'version': 'Version 2.0',
    'copyright': 'Invented alphabet by Frank Brown',
})
fb.setupOS2(sTypoAscender=830, sTypoDescender=-220, usWinAscent=830, usWinDescent=220)
fb.setupPost()
font = fb.font
ttf = os.path.join(OUT, 'Atmoran-Regular.ttf')
font.save(ttf)
font.flavor = 'woff2'
font.save(os.path.join(OUT, 'Atmoran-Regular.woff2'))
print('wrote', ttf, os.path.getsize(ttf), 'bytes; glyphs:', len(order))

# ---- SVG atlas (filled claw wedges, for engines/icons/carving decals) ----
cells = []
for i, ch in enumerate(sorted(G)):
    col, row = i % 7, i // 7
    def _poly(s):
        return stroke_polygon(s[0], width=s[1]) if isinstance(s, tuple) else stroke_polygon(s)
    paths = ''.join(
        '<path d="M' + ' L'.join(f'{x},{700-y}' for x, y in _poly(s)) + ' Z"/>' for s in G[ch])
    cells.append(f'<g transform="translate({col*680+40},{row*900+40})">'
                 f'<text x="0" y="-5" font-family="sans-serif" font-size="64" fill="#888">{ch}</text>'
                 f'<g fill="#111">{paths}</g></g>')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {7*680} {4*900}" '
       f'width="{7*680}" height="{4*900}"><rect width="100%" height="100%" fill="white"/>'
       + ''.join(cells) + '</svg>')
open(os.path.join(OUT, 'atmoran-glyphs.svg'), 'w').write(svg)
print('wrote svg atlas')
