# Neon Transcription — Frank's Atmoran Alphabet (A–Z)

**Primary sources verified:**
- Original notebook photo: `/home/hatch/workspace/user/files/c28a83e7-ec5e-4fd9-986e-6ac99ffef580_9_pe1j.jpg` (2048×922, inspected raw and local-background-normalized at 3×–6× magnification, calibrated to ruled-line baselines)
- Nova's comparison sheet: `/home/hatch/workspace/atmoran-font/dist/compare-sheet.png`
- Nova's current glyph definitions: `/home/hatch/workspace/atmoran-font/build_font.py`
- Zoomed row & sample crops: `/home/hatch/workspace/atmoran-font/work/row1-zoom.png` through `row5-zoom.png`, `sample.png`, `sample1-zoom.png`–`sample3-zoom.png`
- Dovahzul carving reference: `/home/hatch/workspace/atmoran-font/ref/dovahzul-slab.jpg`
- Full chat thread: `/home/hatch/workspace/atmoran-font/THREAD-atmoran.md`

---

## 1. Root Cause Diagnosis (What Is Fundamentally Wrong in `dist/compare-sheet.png` & `build_font.py`)

Every single one of the 26 glyphs in `build_font.py` has at least one structural, orientational, or proportional discrepancy relative to Frank's notebook sheet. The errors are not isolated tweaks — they come from six systemic misreadings:

1. **Nova broke Frank's core secondary primitive — the small `┐`-hook — into fake dots, ticks, and commas.**
   Across **B, F, H, I, J, L, M, P, T, X, Y** (and the lower halves of **K, S**, plus the middle of **W**), Frank draws a crisp **small angled hook (`┐` — short horizontal/arched top going right, turning downward)**, NOT round dots, straight slanted dashes, or leftward commas. Nova's `dot()`, `tick()`, and `comma()` primitives erased the true script grammar:
   - **B** and **F** use two stacked small `┐`-hooks on the right (Nova drew two dots `:`).
   - **H** uses a centered mid-height `┐`-hook between two tall `7`-arches (Nova drew a dot).
   - **I** and **T** are a minimal pair using `┐`-hooks on both sides of a central `7`-arch (Nova drew slanted ticks `\` and a bottom comma).
   - **L** and **P** are a minimal pair using a lower-right vs. upper-right `┐`-hook (Nova drew a comma on L and a straight tick on P).
   - **J**, **M**, **X**, **Y** all use small `┐`-hooks that Nova turned into straight slashes or fused into adjacent strokes.

2. **Nova replaced tall top-curved `╭` / `(` arcs with sharp angular `<` chevrons (`paren()`).**
   In **B, J, M, O, Q**, Frank's left stroke curves over the **top** to the right (`╭` / gentle `(`) and runs down the left side — it does **not** bend to a sharp `<` elbow at mid-height. In **U**, Frank's left stroke is an open-top bottom-curved `╰` (distinct from `O`'s top-hooked `╭`), not a `<`.

3. **Nova fused separate components into single connected strokes (and inverted curves).**
   - **G**: Two completely separate pieces (`┌` on left + small `T` inside/right). Nova fused them into one wide `Γ`.
   - **K**: Three separate pieces (`7` on left + upper-right `╭` + lower-right `┐`, i.e., `7` + `S`). Nova fused the right two pieces into a connected numeral `5`.
   - **N**: Two separate pieces (`7` on left + separate high-rising `✓`-checkmark on right). Nova fused them into a single continuous zigzag.
   - **Y**: Two separate pieces (upper-left `┐` + long diagonal `/` with a tiny top-right beak). Nova fused them into a single slanted `7`.
   - **Z**: Three separate pieces (upper-left concave-up dish `⌣` + curved top-hooked diagonal `/` + lower-right concave-up dish `⌣`). Nova inverted the top dish into an arch `⌢` and fused the diagonal + bottom dish into a connected `2`.

4. **Nova reversed stroke directions and curves.**
   - **R**: Upper-right piece is a top-capped curve bowing **right** (`⊃` / right-facing loop belly of `R`). Nova drew it backwards as a `C` opening to the right.
   - **Q**: Lower-right tail curves **right-and-down** (`╮`). Nova's `comma()` curves **down-and-left** (`/`).
   - **V**: Upper-right slash leans **forward** (`/`), continuing the right leg of a broken `V`. Nova's `tick()` leans **backward** (`\`).

5. **Nova hallucinated strokes or loops that do not exist in the photo.**
   - **C**: Single curved `╭` arc with angled top beak and subtle bottom curve. Nova drew a 3-stroke square `[` bracket.
   - **S**: Slender upper-left `╭` (stops at top-right) + separate lower-right `╮`. Nova drew a wide mushroom arch `∩` descending on the right.
   - **U**: Open split U-bowl (`╰` + `╯`). Nova invented a full downward left leg on the right piece (`< ✓`).
   - **W**: `[steep L-check]` + `[small lower-middle ┐/arch]` + `[right ✓-check]`. Nova drew a tall peak `^` in the middle and omitted the downward dip on the right `✓`.
   - **X**: `[lower-left inner >/┐]` + `[open tall sweeping ╮-arch]` + `[upper-right ┐]`. Nova hallucinated a closed `D`-loop.

6. **Cramped spacing and oversized strokes collapsed component gaps.**
   In **A, E, H, I, M, T**, Nova's `arch()` hook sweeps 155 units left and collides visually with middle/left marks. Also, in `build_font.py`, rendering small `┐`-hooks at the full `width=104` eats their inner corner and makes them look like blobs/dots; using `build_font.py`'s existing `(pts, width)` tuple feature with `width=74` for small secondary marks keeps every hook razor-crisp in claw-wedge rendering.

---

## 2. Sample Writing Analysis (Bottom of Notebook Page)

The four lines at the bottom of the page contain **5 words/phrases (31 glyphs total)** written larger and darker than the alphabet rows, covering **15 distinct letters (`A, B, F, H, K, L, M, N, O, R, S, T, U, W, Y`)** — many repeated 2 to 7 times.

### Decoded Sample Text

| Line | Position | Decoded Text | Glyphs Present | Notes |
|---|---|---|---|---|
| 1 | Right | **`FRANK`** | `F R A N K` | Frank's first name. |
| 2 | Left | **`WOW`** | `W O W` | Clean large forms of `W` (×2) and `O`. |
| 2 | Right | **`MORTON`** | `M O R T O N` | Middle name / test word. Note: the 5th glyph (`O2`) has a slightly softer top curve than `O1`, leaning toward a gentle `(` + sweeping `╯`, consistent with Frank's quick handwriting of `O` in `TOR` and `BROWN`. |
| 3 | Right | **`BROWN`** | `B R O W N` | Frank's last name. |
| 4 | Full width | **`YOL TOR SHUL`** | `Y O L` · `T O R` · `S H U L` | Skyrim's Fire Breath Dragon Shout (*Yol Toor Shul*, spelled with one `O` in `TOR`). In `SHUL`, between `U`'s left `╰` and the final `L`, there is a faint aborted `7`-arch stroke (Frank started writing `L` early, realized he skipped `U`'s right stroke, drew `U`'s bold sweeping `╯` right over the mistaken `7`, then wrote a crisp `L` (`7` + `┐`) cleanly to the right). |

### How Sample-Text Forms Clarify the Alphabet-Row Forms

- **`A`** (`FRANK` #3): Confirms the middle mark is a **straight short vertical tick `|`** high between two tall `7`-arches (clearly distinct from `H`'s mid-height `┐`-hook and `M`'s high `┐`-hook), and shows the left `7`-arch can descend cleanly to the baseline (Row 1's left arch is slightly wider and stops a bit higher, ~y=50–100).
- **`B`** (`BROWN` #1): Decisively settles that the two right-hand marks are **crisp stacked small `┐`-hooks**, NOT round dots (in Row 1 `B` they are slightly more curved like small `╮` arcs; in `BROWN` their horizontal top + downward drop is unmistakable).
- **`F`** (`FRANK` #1): Decisively settles that the two right-hand marks are **crisp stacked small `┐`-hooks** (directly paralleling `B`, with a left `7`-arch instead of `╭`), NOT dots.
- **`H`** (`SHUL` #2): Decisively settles that the middle mark is a **small `┐`-hook** centered around mid-height (not a dot — Row 2 `H` is faint/small, while `SHUL H` has an unmistakable crisp 90° `┐` corner).
- **`K`** (`FRANK` #5): Decisively confirms `K` is **three separate pieces** — tall `7`-arch + small upper-right `╭` + small lower-right `┐` (the exact `S` pair next to a `7`-arch), NOT a connected `5`. Also confirms the tiny speck above Row 3 `K` is stray paper/pencil dust, not part of the glyph.
- **`L`** (`YOL` #3, `SHUL` #4): Decisively confirms the lower-right mark is a **small `┐`-hook**, NOT a comma or dot.
- **`M`** (`MORTON` #1): Decisively confirms the upper-middle mark is a **small `┐`-hook** (horizontal top turning down), NOT a straight slanted slash, and confirms generous spacing between left `╭`, middle `┐`, and right `7`.
- **`N`** (`FRANK` #4, `MORTON` #6, `BROWN` #5): All 3 sample forms confirm `N` is **two cleanly separated strokes** — tall `7`-arch + separate high-rising `✓`-checkmark — and confirm the tiny faint speck above Row 3 `N`'s checkmark is stray pencil touch-down, not an intentional dot.
- **`O`** (`WOW` #2, `MORTON` #2 & #5, `BROWN` #3, `YOL` #2, `TOR` #2): Across all 6 sample occurrences, `O` consistently pairs a left top-curved `╭`/`(` with a separate right `J`/`╯` arc (upright `J` foot in Row 3 and `YOL`; smoother upward sweep in `WOW`, `MORTON`, `BROWN`, `TOR`), contrasting cleanly with `U`'s open-top `╰` + `╯`.
- **`R`** (`FRANK` #2, `MORTON` #3, `BROWN` #2, `TOR` #3): All 4 sample occurrences confirm all three components: tall left `7`-arch, upper-right **top-capped right-bowing curve (`⊃` / curved `7`)**, and separate clean straight **lower-right diagonal `\`**. They also confirm the tiny faint downward-left stray flick under Row 4 `R`'s diagonal start is pencil hesitation, not an intentional prong.
- **`S`** (`SHUL` #1): Confirms `S` is a **slender, vertically stacked pair of separate hooks** — upper-left `╭` (terminating at top-right, never looping back down) + lower-right `╮`/`┐`.
- **`T`** (`MORTON` #4, `TOR` #1): Confirms both flanking high marks are crisp **small `┐`-hooks**, not straight ticks.
- **`U`** (`SHUL` #3): Confirms the left stroke of `U` is a clean bottom-curved **`╰`** with **no top-right hook** (the key differentiator from `O`), paired with an outward-sweeping right **`╯`**.
- **`W`** (`WOW` #1 & #3, `BROWN` #4): All 3 sample forms decisively clarify `W`'s exact 3-piece anatomy: wide steep-left `L`/`✓`-check + **small lower-middle `┐`/downward-arch hook** + separate right `✓`-checkmark rising high.
- **`Y`** (`YOL` #1): Confirms `Y` is **two completely separate pieces** (upper-left `┐`-hook + long diagonal `/`), AND confirms that the **tiny rightward-downward top beak** at the upper-right tip of the diagonal `/` is intentional (it appears in both Row 5 `Y` and `YOL Y`).

---

## 3. Exact Letter-by-Letter Transcription (A–Z)

*Coordinate convention matches `build_font.py`: 1000 UPM, baseline `y = 0`, cap height `~650–685`, leftmost x normalized near `80`. Each polyline is listed head-to-tail for `stroke_polygon()`. Small secondary marks (`┐`, `╭`, `⌣`, ticks, bars, tails) include width `74` (via `build_font.py`'s existing `(pts, width)` tuple format); acute split-corner check legs use `88`; main tall strokes use default `104`.*

---

### **A**
- **Frank's symbol (Row 1 + `FRANK` #3):**
  Three **completely separate** components arranged left-to-right with open whitespace between them:
  1. **Left component (~40% width, ~95% height):** Tall arched `7`-stem. Starts around upper-left (`y≈585`), arches smoothly up-and-right over the top (`y≈675`), then drops steeply down to near the baseline (in Row 1 it stops slightly above baseline around `y≈50–100` and is noticeably wide-arched; in `FRANK` it drops all the way to baseline `y=0` with a sleeker top).
  2. **Middle component (~5% width, ~30% height):** A short, **straight vertical tick `|`** floating HIGH in the upper third (`y≈455–670`), centered in the gap between the two tall arches. No horizontal cap/hook.
  3. **Right component (~20% width, 100% height):** Tall `7`-arch with a narrower top bar going right (`y≈660–675`), turning steeply down to baseline `y=0`.
- **How Nova's `build_font.py` differs:**
  1. Nova slanted the middle tick heavily backward (`(360,690)->(390,535)`, leaning `\`) instead of vertical `|`.
  2. Nova jammed all three pieces together (`arch(575)` extends left to `x=420`, colliding visually with the middle tick at `x=390`).
  3. Nova's left arch stops far too high (`y=175`, ~25% up from baseline) and feels overly thick/squished into the rest of the glyph.
- **Corrected stroke coordinates:**
  ```python
  'A': [
      [(80, 585), (160, 665), (250, 675), (295, 560), (305, 340), (295, 45)],
      ([(425, 670), (425, 455)], 74),
      [(540, 660), (635, 675), (655, 565), (645, 0)],
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 1 and `FRANK`). Only minor handwritten variance is whether the left arch reaches `y=0` (`FRANK`) or stops slightly high (`Row 1`, `y≈45`).

---

### **B**
- **Frank's symbol (Row 1 + `BROWN` #1):**
  Three **completely separate** components:
  1. **Left component (~35% width, ~95% height):** Tall top-curved `╭` / `(`-arc. Starts at upper-right (`y≈665`), curves left over the top and descends smoothly down the left side to near baseline (`y≈25`), gently curving slightly back right at the very bottom.
  2. **Upper-right component (~28% width, ~32% height):** A **small `┐`-hook** in the upper-right (`y≈425–640`) — short horizontal/slightly arched top going right, turning down into a short vertical leg. (Slightly curved in Row 1; crisp right-angle `┐` in `BROWN`.)
  3. **Lower-right component (~28% width, ~33% height):** A **second small `┐`-hook** stacked directly beneath the first (`y≈75–300`), cleanly separated vertically from Component 2 and horizontally from Component 1.
- **How Nova's `build_font.py` differs:**
  1. Nova replaced the left `╭`/`(` arc with `paren(165)`, a sharp mid-height `<` chevron pointing left.
  2. Nova replaced both right-hand `┐`-hooks with `dot()` (stubby vertical dots `:`), destroying the symbol's identity.
  3. Nova placed the lower mark too high (`y=390` down to `290`) instead of in the lower third (`y≈75–300`).
- **Corrected stroke coordinates:**
  ```python
  'B': [
      [(235, 665), (135, 615), (95, 465), (80, 260), (95, 25)],
      ([(380, 640), (495, 630), (500, 425)], 74),
      ([(380, 300), (495, 290), (500, 75)], 74),
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 1 and `BROWN`).

---

### **C**
- **Frank's symbol (Row 1 only):**
  **One single component** (full height `y≈20–645`, narrow width ~40% of height):
  1. Tall curved `╭`-arc with a **prominent angled top-right hook/beak** starting around upper-right (`y≈645`), angling firmly down-left to the upper-left bend (`y≈605`), sweeping smoothly downward along a gently left-bowed spine, and turning subtly back to the right at the very bottom (`y≈20`).
  - **Pencil ambiguity noted:** At the very bottom tip of Row 1 `C`, there is a tiny fork — a slight downward-right curved foot (`╰`) plus a faint downward vertical drag below the bend. From the raw photo it reads as a pencil double-pass / hesitation on a subtle bottom-right curve (rather than an intentional two-pronged fork), so the path models a single smooth bottom turn without a hard horizontal `[` shelf.
- **How Nova's `build_font.py` differs:**
  1. Nova drew a rigid 3-stroke square bracket `[` with a flat top shelf, straight vertical bar, and flat bottom shelf (`[(360,640),(205,685)]`, `[(195,665),(180,60)]`, `[(185,55),(320,25)]`), losing the curved `╭` profile and inventing a hard bottom horizontal bar.
- **Corrected stroke coordinates:**
  ```python
  'C': [
      [(335, 645), (185, 605), (115, 445), (80, 230), (95, 75), (165, 20)],
  ]
  ```
- **Confidence:** **Medium-High** (does not appear in sample text; a sample word containing `C` would confirm whether the subtle bottom-right flick is intentional vs. plain straight bottom like `J`'s left stroke).

---

### **D**
- **Frank's symbol (Row 1 only):**
  Two **completely separate** components, slightly more compact vertically than full-row letters (~85% of row height, roughly aligned top-to-top and bottom-to-bottom):
  1. **Left component (~8% width, ~85% height):** A nearly vertical, very slightly curved stem `|` (`y≈55–630`), leaning barely right-at-top / left-at-bottom. Its top sits essentially level with the right component's top.
  2. **Right component (~40% width, ~88% height):** A top-hooked, **convex right-curving `)`-arch** (`y≈35–635`) — short top bar going right (`y≈635–620`), bowing smoothly outward to the right through mid-height, and curving gently back inward-left at the bottom (`y≈35`).
- **How Nova's `build_font.py` differs:**
  1. Nova made the left stem far too short (`y=70–500`, stubby ~60% height) compared to the right stroke (`y=0–680`).
  2. Nova used her straight vertical `arch(450)` on the right, losing the convex outward-right `)` bowl curve and extending the top hook way too far left toward the left stem.
- **Corrected stroke coordinates:**
  ```python
  'D': [
      [(115, 630), (95, 335), (80, 55)],
      [(335, 635), (460, 620), (510, 445), (500, 225), (415, 35)],
  ]
  ```
- **Confidence:** **High** for topology and proportions; **Medium-High** on exact baseline sit (in Row 1 `D` sits ~5–8% above the ruled line; a sample word with `D` would confirm whether `D` sits flush on baseline `y=0` in running text).

---

### **E**
- **Frank's symbol (Row 1 only):**
  Two main left/right halves separated by a clear central gap:
  1. **Left component (~35% width, ~92% height):** Curved tall `7`-arch — short horizontal/slightly-up top going right (`y≈620–635`), bowing gently outward-right through upper-mid height and curving back slightly left down to near baseline (`y≈20`).
  2. **Right half (~40% width, ~95% height):**
     - Upper portion: a small `┐`-hook (`y≈355–655`, horizontal top going right, vertical stem dropping to mid-height).
     - Middle: a **bold horizontal crossbar** at mid-height (`y≈330–350`) extending distinctly **left** past the vertical stem and slightly right.
     - Lower portion: a short vertical stem dropping from near the **center** of that horizontal crossbar down to near the baseline (`y≈10`).
  - **Pencil ambiguity noted:** In the 5× zoom of Row 1 `E`, the upper vertical drop (`x≈540`) sits slightly right of the lower vertical stem (`x≈495`), and the bold mid-bar sits right between them. This is genuinely ambiguous between two structural readings: (a) a tall right `7`-arch crossed horizontally at mid-height by a left-extending crossbar, or (b) a small upper `┐`-hook stacked closely above a small lower `T`-mark (matching `G`'s inner `T`). Both interpretations produce nearly the exact same silhouette; the coordinates below preserve the exact pixel placement of all three right-hand strokes (`┐` + bold mid-bar + centered lower stem) without guessing away the offset.
- **How Nova's `build_font.py` differs:**
  1. Nova used full-width `arch(450)` for the right half, whose huge 155-unit left diagonal reaches `x=295` and collides into the left `arch(215)`.
  2. Nova centered the crossbar symmetrically across a straight vertical right stem, missing both the leftward overhang relative to the upper stem and the slight inward curvature of the left `7`.
- **Corrected stroke coordinates:**
  ```python
  'E': [
      [(80, 620), (210, 635), (255, 505), (240, 250), (170, 20)],
      ([(410, 655), (535, 630), (550, 355)], 74),
      ([(385, 330), (580, 350)], 74),
      ([(490, 340), (500, 10)], 74),
  ]
  ```
- **Confidence:** **Medium** (faint pencil in Row 1, not present in sample text). Seeing `E` written in a single sample word or a crisp re-draw of `E` would raise confidence to High by settling whether the right side is a single crossed `7` or a stacked `┐` + `T`.

---

### **F**
- **Frank's symbol (Row 2 + `FRANK` #1):**
  Three **completely separate** components:
  1. **Left component (~36% width, ~96% height):** Tall `7`-arch (top bar going right `y≈645–650`, tall stem descending to baseline `y=0`, leaning very subtly inward-left near the bottom).
  2. **Upper-right component (~28% width, ~34% height):** Small `┐`-hook (`y≈415–645`) — horizontal/slightly-sloped top bar going right, turning sharply down.
  3. **Lower-right component (~28% width, ~35% height):** Second small `┐`-hook (`y≈65–305`) stacked directly underneath Component 2, clearly separated from both Component 1 and Component 2.
- **How Nova's `build_font.py` differs:**
  1. Nova replaced both right-hand `┐`-hooks with `dot()` (two stubby dots `:`), completely misreading the symbol.
  2. Nova placed the upper dot too low (`y=475` instead of `y≈645` aligned with the `7`-arch top) and the lower dot too high (`y=280` ending at `180` instead of descending near baseline).
- **Corrected stroke coordinates:**
  ```python
  'F': [
      [(80, 645), (220, 650), (240, 515), (215, 250), (195, 0)],
      ([(400, 645), (520, 625), (525, 415)], 74),
      ([(395, 305), (515, 285), (520, 65)], 74),
  ]
  ```
- **Confidence:** **High** (unmistakably confirmed in both Row 2 and `FRANK`).

---

### **G**
- **Frank's symbol (Row 2 only):**
  Two **completely separate** components with clear open space between them:
  1. **Left component (~38% width, ~95% height):** Tall `┌`-hook (reversed `7` / hooked left upright) — vertical stem leaning very slightly right-at-top (`y≈20–665`), with a short crisp top bar hooking **right** at cap height (`y≈655–665`), stopping well left of Component 2.
  2. **Right/inner component (~45% width, ~52% height):** A **separate small `T`-shape** sitting in the middle-right (`y≈110–465`):
     - Horizontal top bar (`y≈445–465`, extending both left and right of its stem, with a very subtle upward/wavy contour in pencil).
     - Short stem dropping from the **center** of that top bar down-and-very-slightly-right to `y≈110`.
- **How Nova's `build_font.py` differs:**
  1. Nova **merged the two separate components into one continuous `Γ`** (`[(180,665),(430,655)]`), drawing a wide top roof stretching all the way from the left stem to a tiny right-edge ear (`[(400,610),(440,445)]`).
  2. Nova missed the separate inner `T` entirely (both its mid-height crossbar and its centered downward stem).
- **Corrected stroke coordinates:**
  ```python
  'G': [
      [(270, 655), (135, 665), (115, 510), (100, 260), (80, 20)],
      ([(350, 445), (570, 465)], 74),
      ([(455, 455), (470, 280), (490, 110)], 74),
  ]
  ```
- **Confidence:** **High** (extremely clear in 5× contrast-enhanced Row 2 crop; a sample word containing `G` would only further confirm the exact height of the inner `T`).

---

### **H**
- **Frank's symbol (Row 2 + `SHUL` #2):**
  Three **completely separate** components:
  1. **Left component (~20% width, ~96% height):** Tall `7`-arch (short top bar going right `y≈645–655`, tall stem descending to baseline `y=0`).
  2. **Middle component (~18% width, ~30% height):** A **small `┐`-hook** centered horizontally between the two tall arches at **mid-height** (`y≈255–455`, sitting noticeably lower than `A`'s high tick and `M`'s high `┐`-hook).
  3. **Right component (~20% width, ~98% height):** Tall `7`-arch matching Component 1 (`y=0–665`).
- **How Nova's `build_font.py` differs:**
  1. Nova drew `dot(330, 580)` — a stubby vertical dot sitting too HIGH (`y=480–580`) instead of a mid-height `┐`-hook (`y≈255–455`).
  2. Nova cramped the two arches (`arch(230)` and `arch(500)`), leaving almost no gap around the middle mark.
- **Corrected stroke coordinates:**
  ```python
  'H': [
      [(80, 645), (200, 655), (205, 455), (185, 0)],
      ([(330, 455), (430, 445), (440, 255)], 74),
      [(565, 655), (685, 665), (680, 440), (665, 0)],
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 2 and `SHUL`, where `SHUL H`'s mid-height `┐` is razor-sharp).

---

### **I**
- **Frank's symbol (Row 2 only):**
  Three **completely separate** components in a diagonal top-left / center / bottom-right layout:
  1. **Upper-left component (~18% width, ~29% height):** Small `┐`-hook high at top-left (`y≈470–665`).
  2. **Middle component (~23% width, ~96% height):** Tall `7`-arch (`y=0–655`), separated cleanly from both flanking hooks.
  3. **Lower-right component (~18% width, ~30% height):** Small `┐`-hook low at bottom-right (`y≈85–295`).
- **How Nova's `build_font.py` differs:**
  1. Nova used `tick(105, 690)` (straight slanted slash `\`) at upper-left instead of a `┐`-hook, and jammed it right against the central arch.
  2. Nova used `comma(485, 155)` (a tiny leftward-curving speck at `y=30–155`) at lower-right instead of a crisp `┐`-hook (`y≈85–295`).
- **Corrected stroke coordinates:**
  ```python
  'I': [
      ([(80, 660), (195, 665), (190, 470)], 74),
      [(335, 655), (455, 635), (480, 455), (465, 0)],
      ([(590, 295), (705, 285), (695, 85)], 74),
  ]
  ```
- **Confidence:** **High** (very crisp in 5× Row 2 crop, and cleanly confirmed as the structural minimal pair to `T`).

---

### **J**
- **Frank's symbol (Row 2 only):**
  Two **completely separate** components:
  1. **Left component (~38% width, ~90% height):** Tall `╭`-arc — curves cleanly from upper-right (`y≈615`) leftward over the top and straight/gently down the left side to near baseline (`y≈20`).
  2. **Upper-right component (~27% width, ~32% height):** Crisp **small `┐`-hook** sitting high at upper-right (`y≈455–675`, sitting slightly higher than the top of the left `╭`-arc, with a clean horizontal/slightly-angled top bar turning sharply down-and-slightly-left).
- **How Nova's `build_font.py` differs:**
  1. Nova used `paren(180)` (sharp angular `<` chevron bending back right at the bottom) instead of a top-curved `╭` descending cleanly on the left.
  2. Nova used `tick(405, 690)` (straight slanted dash `\`) instead of a crisp angled `┐`-hook.
- **Corrected stroke coordinates:**
  ```python
  'J': [
      [(255, 615), (150, 570), (100, 430), (85, 220), (80, 20)],
      ([(420, 675), (545, 650), (520, 455)], 74),
  ]
  ```
- **Confidence:** **High** (unmistakably crisp in 5× Row 2 crop).

---

### **K**
- **Frank's symbol (Row 3 + `FRANK` #5):**
  Three **completely separate** components (structurally `[tall 7]` + `[S]`):
  1. **Left component (~35% width, ~93% height):** Tall `7`-arch (short top going right `y≈625–635`, tall straight-ish stem down to baseline `y=0`).
  2. **Upper-right component (~30% width, ~35% height):** Small **`╭`-hook** (`y≈415–655`) — curves upward from mid-right and arches **to the right** over the top, opening downward-right.
  3. **Lower-right component (~29% width, ~44% height):** **Separate** small **`┐`/`╮`-hook** (`y≈15–315`) stacked below Component 2 with a clear horizontal white gap (`y≈315–415`) — goes right across its top and curves/turns downward to near baseline `y≈15`.
  - *(Note: The tiny dot above Row 3 `K` is paper/pencil dust; absent in `FRANK` #5.)*
- **How Nova's `build_font.py` differs:**
  1. Nova fused the two separate right-hand hooks into **one continuous giant numeral `5`** (`[(495,655),(360,640),(355,505),(480,450),(405,110),(300,80)]`), completely inventing a connecting bar and reversing the upper hook's curvature.
- **Corrected stroke coordinates:**
  ```python
  'K': [
      [(80, 625), (220, 635), (240, 480), (235, 0)],
      ([(545, 655), (440, 625), (405, 520), (410, 415)], 74),
      ([(405, 315), (520, 295), (540, 160), (535, 15)], 74),
  ]
  ```
- **Confidence:** **High** (100% consistent between Row 3 and `FRANK` #5).

---

### **L**
- **Frank's symbol (Row 3 + `YOL` #3 + `SHUL` #4):**
  Two **completely separate** components:
  1. **Left component (~36% width, ~94% height):** Tall `7`-arch (top going right `y≈635–640`, tall stem down to baseline `y=0`).
  2. **Lower-right component (~27% width, ~35% height):** Small **`┐`-hook** sitting low at bottom-right (`y≈55–295`), cleanly separated to the right of the tall stem.
- **How Nova's `build_font.py` differs:**
  1. Nova used `comma(420, 170)` — a tiny leftward-curving speck (`y=45–170`) instead of a crisp `┐`-hook (`y≈55–295`).
- **Corrected stroke coordinates:**
  ```python
  'L': [
      [(80, 635), (220, 640), (240, 470), (210, 0)],
      ([(395, 295), (515, 285), (510, 55)], 74),
  ]
  ```
- **Confidence:** **High** (confirmed across 3 occurrences: Row 3, `YOL` #3, and `SHUL` #4).

---

### **M**
- **Frank's symbol (Row 3 + `MORTON` #1):**
  Three **completely separate** components with generous horizontal spacing:
  1. **Left component (~18% width, ~92% height):** Tall curved `╭` / `(`-arc (`y≈20–640`) — curves right at top, runs down the left side (gently curving slightly right at bottom in Row 3; straighter bottom in `MORTON` #1).
  2. **Upper-middle component (~18% width, ~31% height):** Small **`┐`-hook** floating HIGH in the middle gap (`y≈420–630`).
  3. **Right component (~21% width, ~96% height):** Tall `7`-arch (`y=0–650`).
- **How Nova's `build_font.py` differs:**
  1. Nova used sharp angular `paren(140)` (`<`) for the left stroke instead of a curved `╭`/`(`.
  2. Nova used a straight slanted slash `[(300,690),(330,550)]` instead of a crisp `┐`-hook.
  3. Nova cramped all three pieces together (`arch(565)` reaches left to `x=410`, crowding the middle mark).
- **Corrected stroke coordinates:**
  ```python
  'M': [
      [(195, 640), (115, 600), (85, 430), (85, 180), (115, 20)],
      ([(325, 630), (425, 620), (435, 420)], 74),
      [(570, 640), (695, 650), (705, 470), (695, 0)],
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 3 and `MORTON` #1).

---

### **N**
- **Frank's symbol (Row 3 + `FRANK` #4 + `MORTON` #6 + `BROWN` #5):**
  Two **completely separate** components:
  1. **Left component (~32% width, ~94% height):** Tall `7`-arch (`y=0–635`), top bar going right, tall stem descending straight or slanting very slightly rightward to baseline `y=0`.
  2. **Right component (~45% width, ~80% height):** A **separate high-rising `✓`-checkmark** — starts around mid-height (`y≈365`), dips short down-and-slightly-right to a clean bottom vertex (`y≈105`), then sweeps **long up-and-right** all the way to near cap height (`y≈650`).
  - *(Note: The acute bottom vertex of the `✓` is split into two joined polylines meeting at `(480,105)`/`(475,105)` so `stroke_polygon()` renders a solid chiseled vertex without an inner-offset pinhole, matching `build_font.py`'s `check()` pattern.)*
- **How Nova's `build_font.py` differs:**
  1. Nova **fused the two separate components into one continuous zigzag stroke** (`[(75,575)...(405,40)] + [(405,40),(520,430)]`), eliminating the gap completely.
  2. Nova made the right upward arm stop far too low (`y=430` instead of `~650`).
- **Corrected stroke coordinates:**
  ```python
  'N': [
      [(80, 635), (215, 625), (255, 450), (285, 0)],
      ([(430, 365), (480, 105)], 88),
      [(475, 105), (595, 240), (685, 460), (720, 650)],
  ]
  ```
- **Confidence:** **High** (100% consistent across all 4 occurrences: Row 3, `FRANK`, `MORTON`, `BROWN`).

---

### **O**
- **Frank's symbol (Row 3 + `WOW` #2, `MORTON` #2 & #5, `BROWN` #3, `YOL` #2, `TOR` #2):**
  Two **completely separate** components forming a broken upright oval:
  1. **Left component (~29% width, ~92% height):** Tall top-curved `╭`/`(`-arc (`y≈15–635`) — curves clearly **right at the top** (enclosing the upper-left of the oval — the key distinction from `U`), sweeps down the left wall, and turns very gently inward at the bottom.
  2. **Right component (~50% width, ~85% height):** Tall `J`-arc (`y≈75–645`) — tall right wall descending from cap height (`y≈645`) and bending cleanly **left** along the bottom (`y≈75`) toward the bottom of Component 1, leaving a crisp gap at bottom-left and top-center. (In Row 3 and `YOL`, the right wall is upright like a `J`; in faster sample writing like `WOW`/`BROWN`/`MORTON`, it sweeps smoothly outward-right as `╯`.)
- **How Nova's `build_font.py` differs:**
  1. Nova used sharp angular `paren(175)` (`<`) on the left, which bends sharply at mid-height instead of curving over the top.
  2. Nova used a pinched, narrow `jhook(455)` with an inward-hooking tail, making the glyph look like `< J` rather than Frank's open broken oval `╭ J`.
- **Corrected stroke coordinates:**
  ```python
  'O': [
      [(230, 635), (130, 585), (85, 420), (85, 200), (125, 15)],
      [(575, 645), (585, 410), (565, 185), (485, 75), (330, 75)],
  ]
  ```
- **Confidence:** **High** (confirmed across 7 occurrences on the page).

---

### **P**
- **Frank's symbol (Row 3 only):**
  Two **completely separate** components (minimal pair to `L`):
  1. **Left component (~33% width, ~90% height):** Tall gently curved `7`-arch (`y≈20–630`) — short arched top going right, stem bowing very subtly right-then-left down toward baseline.
  2. **Upper-right component (~29% width, ~34% height):** Crisp **small `┐`-hook** sitting HIGH at upper-right (`y≈435–665`, slightly higher than the left arch's top).
- **How Nova's `build_font.py` differs:**
  1. Nova used `tick(455, 690)` (a straight slanted dash `\`) instead of a crisp angled `┐`-hook.
- **Corrected stroke coordinates:**
  ```python
  'P': [
      [(80, 630), (200, 600), (220, 420), (195, 200), (160, 20)],
      ([(380, 665), (500, 650), (505, 435)], 74),
  ]
  ```
- **Confidence:** **High** (very crisp in 5× Row 3 crop, and clean minimal pair to `L`).

---

### **Q**
- **Frank's symbol (Row 4 only):**
  Three **completely separate** components (`O` + bottom-right outward tail):
  1. **Left component (~20% width, ~90% height):** Tall top-curved `╭`/`(`-arc (`y≈25–630`), identical to `O`'s left stroke.
  2. **Center-right component (~45% width, ~83% height):** Tall sweeping `J`/`╯`-arc (`y≈95–650`), sweeping smoothly from lower-center-left along the bottom and up to full cap height on the right.
  3. **Lower-right tail component (~12% width, ~42% height):** A **small `╮`-curved downward-right tail** (`y=0–280`) positioned outside and to the right of Component 2's lower curve, clearly separated by a white gap — curves from upper-left gently **to the right and straight down** to the baseline (`y=0`).
- **How Nova's `build_font.py` differs:**
  1. Nova drew the lower-right tail **backwards**: `comma(575, 180)` curves **down-and-left** (`(575,180)->(497,55)`), opposite to Frank's **down-and-right** `╮` tail!
  2. Nova made the tail far too tiny/low (`y=55–180`) instead of `y≈0–280`.
  3. Nova used sharp angular `paren()` (`<`) and rigid `jhook()` for the `O` body instead of smooth `╭` + sweeping `╯`.
- **Corrected stroke coordinates:**
  ```python
  'Q': [
      [(215, 630), (125, 575), (85, 405), (85, 190), (115, 25)],
      [(580, 650), (565, 430), (500, 215), (385, 95), (285, 115)],
      ([(645, 280), (705, 215), (725, 105), (725, 0)], 74),
  ]
  ```
- **Confidence:** **High** (remarkably crisp and unmistakable in 5× Row 4 crop).

---

### **R**
- **Frank's symbol (Row 4 + `FRANK` #2 + `MORTON` #3 + `BROWN` #2 + `TOR` #3):**
  Three **completely separate** components (confirmed across all 5 occurrences):
  1. **Left component (~23% width, ~90% height):** Tall `7`-arch (short top going right `y≈610–615`, tall stem descending cleanly to baseline `y=0`).
  2. **Upper-right component (~34% width, ~40% height):** A **top-capped right-facing curved loop/belly (`⊃`)** sitting in the upper-right (`y≈385–655`) — consists of a crisp horizontal top bar (`y≈645–655`, overhanging slightly to the right in Row 4, `FRANK`, `MORTON`, `BROWN`) and a short curved stroke descending from its upper-left/center, bowing **outward to the right** and tucking gently **back inward-left** at mid-height (`y≈385`). (Opens to the LEFT, like the upper bowl of Latin `R`.)
  3. **Lower-right component (~45% width, ~38% height):** A **separate straight diagonal leg `\`** starting cleanly below Component 2 (`y≈315`) and slanting **down-and-right** at roughly 45° to near baseline (`y≈55`).
  - *(Note on Row 4 pencil: There is a tiny faint downward-left pencil tick under the top of Row 4 `R`'s diagonal leg; none of the 4 sample-text `R`s (`FRANK`, `MORTON`, `BROWN`, `TOR`) has it — all 4 show a clean straight `\` leg.)*
- **How Nova's `build_font.py` differs:**
  1. Nova drew the upper-right curve **completely backwards** (`[(490,645),(350,655),(335,525),(440,455)]`), making a `C`-shape bowing **left** and opening **right** instead of Frank's top-capped `⊃` bowing **right** and opening **left**!
  2. Nova placed the diagonal leg too shallow and slightly too high (`y=365->215` instead of descending down toward the baseline `y≈55`).
- **Corrected stroke coordinates:**
  ```python
  'R': [
      [(80, 610), (185, 615), (215, 470), (215, 200), (195, 0)],
      ([(385, 655), (585, 645)], 74),
      ([(420, 645), (505, 560), (500, 445), (420, 385)], 74),
      [(395, 315), (525, 190), (660, 55)],
  ]
  ```
- **Confidence:** **High** (verified across 5 clear occurrences on the page; minor handwritten variation is simply how strongly the top horizontal cap overhangs right vs. blending smoothly into the `⊃` curve as in `TOR` #3).

---

### **S**
- **Frank's symbol (Row 4 + `SHUL` #1):**
  Two **completely separate**, slender curved hooks stacked vertically with a slight diagonal left-to-right offset (narrow overall width, ~42% of height):
  1. **Upper-left component (~68% width, ~38% height):** Slender **`╭`-hook** (`y≈415–665`) — rises along the left and curves smoothly **to the right** at top, **terminating at top-right** (does NOT loop back downward on the right).
  2. **Lower-right component (~48% width, ~48% height):** Separate slender **`╮`/`┐`-hook** (`y≈20–340`), offset cleanly to the right and below Component 1 — curves from mid-center right and steeply **down** to near baseline (`y≈20`), curling subtly inward-left at the very bottom.
- **How Nova's `build_font.py` differs:**
  1. Nova made the upper component a huge wide **upside-down horseshoe/arch `∩`** (`(140,455)->(225,640)->(390,660)->(470,540)->(465,415)`) that curves all the way back down the right side — completely altering the glyph's silhouette.
  2. Nova made the glyph much too wide relative to its height.
- **Corrected stroke coordinates:**
  ```python
  'S': [
      ([(275, 665), (165, 635), (95, 545), (90, 415)], 74),
      ([(215, 340), (315, 300), (345, 180), (315, 20)], 74),
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 4 and `SHUL` #1, and matches the right half of `K` in Row 3 and `FRANK` #5).

---

### **T**
- **Frank's symbol (Row 4 + `MORTON` #4 + `TOR` #1):**
  Three **completely separate** components (minimal pair to `I`):
  1. **Upper-left component (~18% width, ~29% height):** Small **`┐`-hook** sitting HIGH at top-left (`y≈450–650`).
  2. **Middle component (~20% width, ~91% height):** Tall **`7`-arch** descending cleanly to baseline (`y=0–620`), separated evenly from both flanking hooks.
  3. **Upper-right component (~18% width, ~30% height):** Small **`┐`-hook** sitting HIGH at top-right (`y≈475–685`, characteristically sitting just a hair higher than the center arch in Row 4 and `TOR` #1).
- **How Nova's `build_font.py` differs:**
  1. Nova drew straight slanted dashes `\` (`tick(85, 690)` and `tick(555, 690)`) on both sides instead of crisp angled `┐`-hooks.
  2. Nova crowded the left tick into the central `arch(365)` top diagonal.
- **Corrected stroke coordinates:**
  ```python
  'T': [
      ([(80, 650), (195, 645), (195, 450)], 74),
      [(335, 620), (445, 610), (460, 430), (440, 0)],
      ([(595, 685), (710, 685), (690, 475)], 74),
  ]
  ```
- **Confidence:** **High** (100% consistent across all 3 occurrences: Row 4, `MORTON` #4, `TOR` #1).

---

### **U**
- **Frank's symbol (Row 4 + `SHUL` #3):**
  Two **completely separate** symmetrical-ish curved arcs forming an **open-top U-bowl** split at the bottom center:
  1. **Left component (~30% width, ~88% height):** Curved **`╰`-arc** (`y≈60–640`) — starts open at upper-left with **no top-right hook** (distinguishing `U` from `O`), descends gently curved along the left wall, and curves smoothly **right** along the bottom toward bottom-center.
  2. **Right component (~45% width, ~86% height):** Curved **`╯`-arc** (`y≈75–640`) — starts low at bottom-center-right (clearly separated by a bottom gap from Component 1) and sweeps smoothly **right and upward**, leaning slightly outward-right to cap height (`y≈640`).
- **How Nova's `build_font.py` differs:**
  1. Nova used `paren(165, 600, 40)` (a sharp angular `<` pointing left at mid-height) instead of an open-top bottom-curved `╰`.
  2. Nova **hallucinated a full downward left leg** on the right component (`[(395,565),(445,105),(605,300)]`), turning `╯` into a sharp `V`-check whose right arm stops at half height (`y=300` instead of `640`)!
- **Corrected stroke coordinates:**
  ```python
  'U': [
      [(125, 640), (90, 430), (95, 230), (160, 105), (245, 60)],
      [(365, 75), (465, 130), (550, 325), (605, 640)],
  ]
  ```
- **Confidence:** **High** (crystal clear in Row 4 `U`, and the left open-top `╰` vs. `O`'s top-hooked `╭` is confirmed in `SHUL` #3).

---

### **V**
- **Frank's symbol (Row 4 only):**
  Two **completely separate** components forming a broken asymmetric `V`:
  1. **Left/bottom component (~55% width, ~72% height):** An angular **`L` / open check** (`y≈110–585`) — steep, nearly vertical left stroke dropping from upper-left (`y≈585`) to a sharp bottom-left corner (`y≈110`), then a straight angled right leg rising **up-and-right** at roughly 30°–35° to lower-mid height (`y≈260`).
  2. **Upper-right component (~18% width, ~35% height):** A short, crisp **forward-leaning diagonal slash `/`** (`y≈445–680`) floating cleanly ABOVE-RIGHT of Component 1's right tip, leaning top-right to bottom-left (`/` at ~65°–70°), visually continuing the upper-right arm of a `V`.
  - *(Note: Component 1's bottom vertex is split into two joined polylines at `(90,110)` for clean chiseled corner rendering in `stroke_polygon()`.)*
- **How Nova's `build_font.py` differs:**
  1. Nova drew a wide symmetric `V` (`(100,560)->(305,35)->(470,320)`) instead of Frank's steep almost-vertical left leg + shallower upward-right leg.
  2. Nova drew the upper-right mark leaning **backwards (`\`)** (`tick(525, 580)` going `(525,580)->(573,440)`) instead of forward-leaning `/`, and placed it too low (`y=440–580` instead of rising above the left leg to `y≈680`).
- **Corrected stroke coordinates:**
  ```python
  'V': [
      [(105, 585), (95, 340), (90, 110)],
      ([(90, 110), (225, 195), (325, 260)], 88),
      ([(505, 680), (455, 540), (425, 445)], 74),
  ]
  ```
- **Confidence:** **High** (extremely crisp and dark in Row 4).

---

### **W**
- **Frank's symbol (Row 5 + `WOW` #1 & #3 + `BROWN` #4):**
  Three **completely separate** components arranged left-to-right (wide glyph, ~1.4× cap height):
  1. **Left component (~29% width, ~78% height):** Wide steep-left **`L`/`✓`-check** (`y≈85–610`) — steep left leg down to a curved/angled bottom corner (`y≈85`), sweeping up-and-right at ~35°–40° to mid-height (`y≈325`).
  2. **Middle component (~12% width, ~36% height):** A **small `┐`-hook / downward arch** sitting in the **lower-middle** (`y≈115–355`) cleanly separated from both flanking checks — arches slightly up-and-right and turns steeply downward. (Slightly arched in Row 5; crisp small `┐`-hook in `WOW` #1, `WOW` #3, and `BROWN` #4.)
  3. **Right component (~28% width, ~80% height):** A **separate high-rising `✓`-checkmark** (`y≈105–640`, matching `N`'s right stroke) — starts around mid-height (`y≈355`), dips short down-right to a bottom corner (`y≈105`), then sweeps long **up-and-right** to cap height (`y≈640`).
  - *(Note: Both acute bottom check corners are split cleanly into two joined strokes at their vertices so `stroke_polygon()` has zero inner-offset pinholes.)*
- **How Nova's `build_font.py` differs:**
  1. Nova replaced the small lower-middle `┐`/arch with a **tall symmetric peak `^`** floating at mid-high height (`(380,290)->(465,470)->(555,295)`).
  2. Nova omitted the entire downward left dip of the right `✓`-checkmark, drawing only a single straight diagonal `/` (`[(600,90),(725,545)]`).
  3. Nova compressed the horizontal spacing so it looked like a fragmented Latin `W`.
- **Corrected stroke coordinates:**
  ```python
  'W': [
      [(110, 610), (85, 310), (125, 85)],
      ([(125, 85), (245, 190), (355, 325)], 88),
      ([(465, 335), (540, 355), (575, 250), (580, 115)], 74),
      ([(745, 355), (780, 105)], 88),
      [(775, 105), (890, 290), (1005, 640)],
  ]
  ```
- **Confidence:** **High** (100% consistent across all 4 occurrences: Row 5, `WOW` ×2, `BROWN`).

---

### **X**
- **Frank's symbol (Row 5 only):**
  Three **completely separate** open components:
  1. **Lower-left inner component (~19% width, ~32% height):** A small angled **`>` / tilted `┐`-hook** (`y≈85–300`) tucked under the left side of the main arch — goes right-and-slightly-down to an angled point (`x=195, y=250`), then turns sharply **down-and-left** (`x=135, y=85`).
  2. **Center/main component (~59% width, ~87% height):** A **tall, open sweeping `╮`-arch** (`y≈35–625`) — starts at upper-left (`x=90, y=610`), arches smoothly right over its top (`y=625`), and curves steeply **down-and-right** all the way to bottom-right (`x=435, y=35`). Completely open on the left and bottom — **NOT a closed loop**.
  3. **Upper-right component (~17% width, ~31% height):** A **small `┐`-hook** (`y≈465–675`) sitting HIGH outside the upper-right of the main arch — short top bar going right/slightly-up, sharp corner turning downward.
- **How Nova's `build_font.py` differs:**
  1. Nova **hallucinated a closed `D`-shaped loop** (`[(185,290),(215,565),(365,665),(390,290),(330,90),(210,55)]`), completely missing that the lower-left mark is a separate inner `>`/`┐` hook and that the main arch is wide open on the left and bottom!
  2. Nova replaced the upper-right `┐`-hook with a straight slanted slash `\` (`tick(500, 690)`).
- **Corrected stroke coordinates:**
  ```python
  'X': [
      ([(85, 300), (195, 250), (135, 85)], 74),
      [(90, 610), (205, 625), (335, 480), (415, 250), (435, 35)],
      ([(565, 650), (665, 675), (655, 465)], 74),
  ]
  ```
- **Confidence:** **High** (remarkably dark, crisp, and unambiguous in 5× Row 5 crop).

---

### **Y**
- **Frank's symbol (Row 5 + `YOL` #1):**
  Two **completely separate** components:
  1. **Upper-left component (~26% width, ~28% height):** Small **`┐`-hook** (`y≈450–635`) sitting HIGH at upper-left, cleanly separated to the left of the diagonal. (Horizontal top in Row 5; slightly rising corner in `YOL` #1.)
  2. **Main diagonal component (~86% width, ~97% height):** Long straight/gently-curved **diagonal slash `/`** sweeping from **upper-right** down to **bottom-left** (`y≈20`), with a **small rightward-downward top beak/hook** at its very upper-right tip (`(565,625)->(495,675)->...`, clearly present in BOTH Row 5 `Y` and `YOL` #1!).
- **How Nova's `build_font.py` differs:**
  1. Nova **fused the two separate components into one connected slanted `7`** (`[(250,545),(330,675),(445,645)] + [(435,650),(185,0)]`), completely erasing the upper-left `┐`-hook and the gap!
- **Corrected stroke coordinates:**
  ```python
  'Y': [
      ([(80, 635), (195, 625), (205, 450)], 74),
      [(565, 625), (495, 675), (385, 510), (250, 275), (145, 20)],
  ]
  ```
- **Confidence:** **High** (confirmed in both Row 5 and `YOL` #1, including the small top-right beak on the diagonal).

---

### **Z**
- **Frank's symbol (Row 5 only):**
  Three **completely separate** components (wide glyph, roughly horizontal-diagonal-horizontal broken `Z`):
  1. **Upper-left component (~33% width, ~19% height):** Small **concave-up shallow dish / cup (`⌣`)** sitting HIGH at upper-left (`y≈550–675`) — drops briefly on the left, levels horizontally rightward, and turns very gently upward at its right tip.
  2. **Middle diagonal component (~44% width, ~83% height):** Long curved **top-hooked diagonal `/`** (`y≈115–665`) — starts with a small rightward-turning top cap/hook (`(460,665)->(565,655)`), curves steeply down-and-left in a smooth gentle arc to bottom-left (`x=275, y=115`).
  3. **Lower-right component (~34% width, ~14% height):** **Completely separate** small **concave-up shallow dish / cup (`⌣`)** sitting LOW at bottom-right (`y≈105–195`) — starts well to the right of the diagonal's bottom tip (`x=530` vs. `275`, wide clear gap), dips gently and sweeps horizontally rightward, turning slightly up at the right end.
- **How Nova's `build_font.py` differs:**
  1. Nova **inverted the upper-left dish `⌣` upside-down** into a convex arch/hill `⌢` (`(45,530)->(120,615)->(205,600)->(270,545)`).
  2. Nova **fused the middle diagonal and lower-right dish into a connected sharp `2`-base** (`...(225,140)->(232,55)->(565,65)`), erasing the gap, the diagonal's top hook, and the concave-up dish curve of the bottom piece.
- **Corrected stroke coordinates:**
  ```python
  'Z': [
      ([(85, 675), (105, 570), (205, 550), (300, 585)], 74),
      [(460, 665), (565, 655), (545, 520), (445, 345), (275, 115)],
      ([(530, 195), (520, 120), (630, 105), (745, 145)], 74),
  ]
  ```
- **Confidence:** **High** (remarkably dark, crisp, and unambiguous in 5× Row 5 crop).

---

## 4. Drop-In Replacement Block for `build_font.py`

This exact dictionary has been visually verified end-to-end through `build_font.py`'s exact `stroke_polygon()` claw-wedge renderer against all 5 alphabet rows and all 5 sample phrases (`FRANK`, `WOW`, `MORTON`, `BROWN`, `YOL TOR SHUL`).

**Builder notes for Nova:**
- Replace lines 46–75 (`G = {}` ... `G['Z'] = ...`) in `build_font.py` directly with the block below. No reinterpretation or helper-function wrapping needed.
- `SM = 74` uses `build_font.py`'s existing `(pts, width)` tuple convention so small `┐`/`╭`/`⌣` hooks render crisply without collapsing into dots under `width=104`.
- Recommend increasing right-side padding in `advance()` from `max(xs) + 85` to `max(xs) + 125` (keeping left offset `+80`) so wide multi-component glyphs (`A, H, I, M, T, W, Z`) stay visually grouped as distinct letters rather than bleeding into neighboring letters in running text.

```python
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
        ([(410, 655), (535, 630), (550, 355)], SM),
        ([(385, 330), (580, 350)], SM),
        ([(490, 340), (500, 10)], SM),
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
```

---

## 5. Confidence Summary Table

| Letter | In Sample Text? | Confidence | What Would Raise / Confirm It |
|---|---|---|---|
| **A** | Yes (`FRANK`) | **High** | Confirmed. Only minor style choice: left arch stopping at `y≈45` (Row 1) vs. baseline `y=0` (`FRANK`). |
| **B** | Yes (`BROWN`) | **High** | Confirmed (`╭` + two stacked `┐`-hooks). |
| **C** | No | **Medium-High** | A sample word containing `C` to verify whether the tiny bottom-right curve/flick is intentional vs. plain straight foot. |
| **D** | No | **Medium-High** | A sample word containing `D` to confirm whether it sits flush on baseline `y=0` in running text (compact in Row 1). |
| **E** | No | **Medium** | **Single highest-priority check with Frank:** a clearer/sample `E` to confirm whether the right half is a tall `7` crossed by a left-extending mid-bar or a stacked `┐` over `T`. |
| **F** | Yes (`FRANK`) | **High** | Confirmed (`7` + two stacked `┐`-hooks). |
| **G** | No | **High** | Very clear in 5× Row 2 (`┌` + separate inner `T`); a sample word with `G` would only verify exact inner-`T` height. |
| **H** | Yes (`SHUL`) | **High** | Confirmed (`7` + mid-height `┐` + `7`). |
| **I** | No | **High** | Crisp in 5× Row 2 and exact minimal pair to `T`; sample word would confirm exact lower-right `┐` height. |
| **J** | No | **High** | Crisp in 5× Row 2 (`╭` + high `┐`). |
| **K** | Yes (`FRANK`) | **High** | Confirmed (`7` + `╭` + `┐`, three separate strokes). |
| **L** | Yes (`YOL`, `SHUL`) | **High** | Confirmed (`7` + lower-right `┐`). |
| **M** | Yes (`MORTON`) | **High** | Confirmed (`╭`/`(` + high `┐` + `7`). |
| **N** | Yes (`FRANK`, `MORTON`, `BROWN`) | **High** | Confirmed (`7` + separate high-rising `✓`). |
| **O** | Yes (×6: `WOW`, `MORTON`×2, `BROWN`, `YOL`, `TOR`) | **High** | Confirmed (`╭`/`(` + separate `J`/`╯`). |
| **P** | No | **High** | Crisp in 5× Row 3 and exact minimal pair to `L` (`7` + upper-right `┐`). |
| **Q** | No | **High** | Crisp in 5× Row 4 (`O` + separate downward-right `╮` tail). |
| **R** | Yes (×4: `FRANK`, `MORTON`, `BROWN`, `TOR`) | **High** | Confirmed (`7` + top-capped right-bowing `⊃` + separate `\` leg). |
| **S** | Yes (`SHUL`) | **High** | Confirmed (slender upper-left `╭` + separate lower-right `╮`). |
| **T** | Yes (`MORTON`, `TOR`) | **High** | Confirmed (high-left `┐` + `7` + high-right `┐`). |
| **U** | Yes (`SHUL`) | **High** | Confirmed (open-top `╰` + separate outward `╯`). |
| **V** | No | **High** | Crisp and dark in Row 4 (steep `L`-check + separate forward `/` slash). |
| **W** | Yes (`WOW`×2, `BROWN`) | **High** | Confirmed (`L`-check + small lower-mid `┐`/arch + high-rising `✓`). |
| **X** | No | **High** | Crisp and dark in Row 5 (lower-left `>`/`┐` + open sweeping `╮`-arch + high-right `┐`). |
| **Y** | Yes (`YOL`) | **High** | Confirmed (high-left `┐` + separate long `/` with tiny top-right beak). |
| **Z** | No | **High** | Crisp and dark in Row 5 (upper-left `⌣` + top-hooked `/` + separate lower-right `⌣`). |
