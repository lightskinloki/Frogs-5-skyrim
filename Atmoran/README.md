# Atmoran — Frank's letter-replacement alphabet

Frank Brown's invented Atmoran alphabet for FROGS 5 Skyrim, as a working font.
The alphabet is a puzzle already presented to players: symbols are exact,
no creative liberty. Verified by Frank Dec 29, 2026 ("Yep got it").
Bottom part of E is the same component as the top of R (Frank, Dec 29, 2026).

Purpose: Nova makes and prints Atmoran puzzles and lore for the table —
inscriptions, stele carvings, lore books players must decipher. Lore, not shouts.

## Files
- `Atmoran-Regular.ttf` / `.woff2` — the font. Type English, get Atmoran.
  Upper/lowercase map to the same glyph. No digits on Frank's sheet (none invented).
- `atmoran-glyphs.svg` — glyph atlas. `specimen.png`, `compare-sheet.png` — proof sheets.
- `gm-key-sheet.png` — GM letter key. `player-carving-handout.png` — player handout, no key.
- `dragon-priests-atmoran.pdf` — *The Dragon Priests* lore book rendered in Atmoran (6-page sample).
- `make_puzzle.py` — text -> print-ready stone carving (Letter, 300 dpi) + GM answer key.
- `make_lore_book.py` — lore-book text file -> Atmoran PDF.
- `build_font.py` — font builder. `NEON-TRANSCRIPTION.md` — glyph transcription record.

## Use
```
python3 make_puzzle.py "INSCRIPTION TEXT" --title "TITLE" --out puzzle --key
python3 make_lore_book.py "Lore Books/<book>.txt" --title "Title" --out book
```
Scripts expect the font at `dist/Atmoran-Regular.ttf` relative to the
atmoran-font workspace; adjust FONT path if run from this folder.
