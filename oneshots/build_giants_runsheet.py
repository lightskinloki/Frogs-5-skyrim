"""Build the offline table edition from its text, CSS and JS.

Edit WHAT_THE_GIANTS_GUARD_MODULE.txt, giants_console.css and giants_console.js,
then run this script. The permanent runsheet in oneshots and scratch compatibility
copies are regenerated. Browser session notes and combat saves are never removed.
The original adventure RTF is checked byte-for-byte; browser notes are separate.
"""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import html
import re

ROOT = Path(__file__).resolve().parent
ORIGINAL = ROOT.parent / 'oneshots' / 'what the giants guard.rtf'
SOURCE = ROOT / 'WHAT_THE_GIANTS_GUARD_MODULE.txt'
DELIVERABLE = ROOT.parent / 'oneshots' / 'WHAT_THE_GIANTS_GUARD_RUNSHEET.html'


def esc(value):
    return html.escape(str(value), quote=True)


def inline(value):
    value = re.sub(r'#([a-z][a-z-]+)', lambda m: '<a href="#' + m[1] + '">' + esc(m[0]) + '</a>', esc(value))
    return re.sub(r'\b(?:Very Easy|Very Hard|Nearly Impossible|Impossible|Standard|Mythic|Easy|Hard) (?:Might|Agility|Magic|Guile)(?: \([+-]?\d+\))?', lambda m: '<strong>' + m[0] + '</strong>', value)


def read_sequence(lines):
    """Keep the entire spoken beat inside one blue block; cues stay GM-only."""
    paragraphs = []
    for line in lines:
        if line.startswith('READ: '):
            line = line[6:]
        spoken = re.fullmatch(r'(?:SAY )?([A-Z][A-Z \'-]*): (".*")', line)
        if spoken:
            paragraphs.append('<p class="read-dialogue"><b>' + esc(spoken[1]) + ':</b> ' + inline(spoken[2]) + '</p>')
        else:
            paragraphs.append('<p>' + inline(line) + '</p>')
    return '<div class="read-aloud"><b class="read-label">READ ALOUD — COMPLETE BEAT</b>' + ''.join(paragraphs) + '</div>'


def render_lines(lines):
    output, spoken = [], []
    def flush():
        if spoken:
            output.append(read_sequence(spoken))
            spoken.clear()
    for line in lines:
        if line.startswith('READ: ') or re.fullmatch(r'(?:SAY )?[A-Z][A-Z \'-]*: ".*"', line):
            spoken.append(line)
        else:
            flush()
            output.append(paragraph(line))
    flush()
    return ''.join(output)


def paragraph(line):
    if line.startswith('PAUSE: '):
        return '<div class="pause"><b>STOP — PLAYERS RESPOND:</b> ' + inline(line[7:]) + '</div>'
    if line.startswith('CUE: '):
        return '<div class="gm-note"><b>READ WHEN:</b> ' + inline(line[5:]) + '</div>'
    if line.startswith('GM: '):
        return '<div class="gm-note"><b>GM:</b> ' + inline(line[4:]) + '</div>'
    if line.startswith('READ: '):
        return read_sequence([line])
    spoken = re.search(r'(?:SAY )?([A-Z][A-Z \'-]*)(?:, ([^:\n]+))?: ("[^"]*")', line)
    if spoken:
        before, after = line[:spoken.start()].strip(), line[spoken.end():].strip()
        cue = ' — ' + spoken[2] if spoken[2] else ''
        return ('<div class="gm-note">' + inline(before) + '</div>' if before else '') + ('<div class="gm-note"><b>READ WHEN:</b> ' + esc(spoken[2]) + '</div>' if spoken[2] else '') + read_sequence([spoken[1] + ': ' + spoken[3]]) + ('<div class="gm-note">' + inline(after) + '</div>' if after else '')
    return '<p class="gm-text">' + inline(line) + '</p>'


def tracker(actor, label, fp=False):
    fields = ['hp', 'dr'] + (['fp', 'temp'] if fp else [])
    controls = ''.join('<label>' + {'hp':'HP', 'dr':'DR', 'fp':'FP', 'temp':'Temp HP'}[f] +
                       '<input type="number" data-field="' + f + '" aria-label="' + esc(label + ' ' + f) + '"></label>' for f in fields)
    buttons = '<button data-action="hurt">Lose HP (after DR)</button><button data-action="heal">' + ('Add Temp HP' if fp else 'Restore HP') + '</button>'
    if fp:
        buttons += '<button data-action="spend">Spend FP</button><button data-action="focus">Restore FP</button><button data-action="equilibrium">Equilibrium</button>'
    profiles = {'giant':'M18 / A12 / Magic8 / G16. Major club 26 → stone 32 (ignores 2 DR).', 'hrodulf':'M17 / A15 / Magic8 / G12. Major pick 20 / crit 40, ignores 2 DR.', 'hirt':'M16 / A10 / Magic10 / G4. Major axe 10 / crit 20 + Bleed.'}
    profile = profiles.get(actor, 'M16 / A14 / Magic8 / G12. Major melee 13 / crit 26.')
    return '<div class="tracker" data-actor="' + actor + '"><h3>' + esc(label) + '</h3><p class="status">' + esc(profile) + '</p><div class="fields">' + controls + '</div><label>Amount (one resolved hit)<input class="amount" type="number" min="0" value="1"></label><div class="buttons">' + buttons + '</div><p class="status">Use Lose HP for automatic phase / Avoid Death handling. Direct fields are manual corrections. DR has already been applied to the amount.</p><label>Conditions / notes<input data-field="conditions" type="text"></label><output class="actor-status" aria-live="polite"></output></div>'


HIRT = '''RULE: HIRT -- COMPLETE TABLE CARD / SOURCE: Toryggs legacy/Npcs/Hirt
Might 16 | Agility 10 | Magic 10 | Guile 4 | True HP 42 | FP 20 | Natural DR 2; rags DR 0.
Headsman's Axe | Major | Might | Melee 5 feet | 10 physical; critical 20. Successful axe hits inflict Bleeding: 1 damage per turn, stacking with subsequent applications per the status rules.
Fighting Stance | Minor | 3 FP | An extra axe attack, same roll and damage.
Avoid Death | Passive, once per adventure | At true HP 0 or below immediately add 10 true HP. Excess damage can still leave him down. This explicit exception overrides his ordinary rest-only true healing. Mark the checkbox when used.
Bio-Siphon | Major | 10 FP | Range 30 feet | Roll Magic 10. Hit: 5 irreducible + 5 fire; gain 20 Temporary HP. Natural 1 doubles attack damage, not the 20 Temporary HP. Apply target fire DR normally; the irreducible component bypasses it.
Mist Form | Reaction (off-turn Bonus) | 8 FP | On being hit by an attack, physical immunity until start of next turn. Adjacent creatures take 4 fire, ordinary DR applies. The source addendum's broader attack trigger is used here; it grants physical immunity, not spell immunity.
Vampiric Grip | Minor | 6 FP | Range 40 feet | Magic 10 success pulls target 20 feet toward Hirt and holds it; otherwise Paralyzed while held. Local escape ruling for the source's unspecified escape roll: target spends Major, opposed Might versus Hirt's Magic 10; both succeed -> lower die; ties reroll; both fail -> hold continues. Hirt releases as an on-turn Free action. No recurring cost invented.
Equilibrium | Minor | 0 FP | Lose 10 irreducible TRUE HP, bypassing Temp HP; regain 20 FP, capped at 20. The button applies this exact exchange and checks Avoid Death.
Sanguine Overload | Passive | At 84+ total HP including Temp, melee adds +2 fire. Fire damage taken is halved; frost effects immune; sunlight damage 0. No standard vampire stat bonuses.
Critical Burn | Feed every 12 hours | If missed: all rolls at Disadvantage, 1 irreducible damage every 10 minutes. Mark Burn manually. Food/feed adjudication remains his actual source physiology, not free true healing.
Temporary HP | Uncapped | Incoming damage consumes Temp first. Out of combat lose 5 Temp every 10 minutes. Feeding/Bio-Siphon heal into Temp; other ordinary healing cannot restore true HP. The Add Temp button tracks that pool; it does not assert that a spell can heal him.
Rest | Only normal true healing | Short Rest 1 secure hour restores 21 true HP and 10 FP, plus converts existing Temp into true HP up to 42 and vents excess. Secure Long Rest 8 hours restores true HP 42 / FP 20, vents Temp, refreshes Avoid Death. Enter the rested values manually. No rest revives a dead actor.
Downed | Apply Avoid Death first | If still at/below 0, use the encounter's explicit bandaging/death deadline. Temp HP alone does not wake an unconscious true-HP-zero Hirt. Stabilize before resting. No bite damage, new spell list, or unlisted equipment invented.
Roleplay | Ragged breath, arm-scratching, constant raw meat/scraps/bones. Source line: "Sorry. Hungry. Sorry." He seeks Valerius Caelus, who made him; he never supplies a free solution or dictates PC choices.'''


def companion():
    return '<details class="hirt"><summary>Hirt — full abilities and synchronized tracker</summary>' + tracker('hirt', 'Hirt', True) + '<label><input type="checkbox" class="avoid-death"> Avoid Death used this adventure</label><label><input type="checkbox" class="burn"> Critical Burn active</label>' + render(HIRT) + '</details>'


def render(block):
    first, *lines = block.splitlines()
    if first == 'TRACKERS: giant':
        return tracker('giant', 'Burial guardian — current phase') + '<div class="counter"><label>Phase (manual correction)<select id="giant-phase"><option value="1">1 — Club</option><option value="2">2 — Standing stone</option></select></label><button id="pc-turn">A PC turn ended</button><button id="counter-clear">Clear villain counter</button><output id="villain-status" aria-live="polite"></output><p>NPC turns never advance this counter. Resolve the listed saves manually.</p></div>'
    if first == 'TRACKERS: pines':
        return '<div class="tracker-grid">' + tracker('hrodulf', 'Hrodulf') + ''.join(tracker('picker'+str(i), 'Barrow-Picker '+str(i)) for i in range(1, 5)) + tracker('torsten', 'Torsten — only if rearmed') + tracker('runa', 'Runa — only if rearmed') + '</div>'
    if first == 'COMPANION: Hirt':
        return companion()
    if first.startswith('BRANCH: '):
        return '<details class="branch"><summary>' + esc(first[8:]) + '</summary>' + render_lines(lines) + '</details>'
    if first.startswith('RULE: '):
        return '<div class="rules"><h3>' + esc(first[6:]) + '</h3>' + ''.join(paragraph(x) for x in lines) + '</div>'
    if first.startswith('HANDOUT '):
        return '<div class="handout"><h3>' + esc(first.split(': ', 1)[1]) + '</h3><div class="handout-text">' + ''.join('<p>'+esc(x)+'</p>' for x in lines) + '</div><button class="copy-handout">Copy player handout</button></div>'
    if first.startswith('GM: '):
        if any(re.match(r'(?:READ|SAY|PAUSE|CUE):?\s', line) for line in lines):
            return render_lines([first] + lines)
        return '<div class="gm-note"><b>GM:</b> ' + inline(' '.join([first[4:]] + lines)) + '</div>'
    if first.startswith('EXIT: '):
        return '<div class="exit">' + inline(first[6:]) + '</div>'
    if first.startswith('READ: '):
        return render_lines([first] + lines)
    return render_lines([first] + lines)


original_hash = hashlib.sha256(ORIGINAL.read_bytes()).hexdigest()
parts = re.split(r'(?m)^## (.+)$', SOURCE.read_text(encoding='utf-8'))
nav, scenes = [], []
for heading, body in zip(parts[1::2], parts[2::2]):
    scene_id, title, subtitle = [x.strip() for x in heading.split('|')]
    assert re.fullmatch(r'[a-z][a-z-]*', scene_id), scene_id
    blocks = [x for x in re.split(r'\n\s*\n', body.strip()) if x]
    merged = []
    for block in blocks:
        # Never join across a cue, player pause, rule, or conditional boundary.
        if merged and merged[-1].startswith('READ: ') and re.fullmatch(r'SAY [A-Z][A-Z \'-]*: ".*"', block):
            merged[-1] += '\n' + block
        else:
            merged.append(block)
    rendered = ''.join(render(x) for x in merged)
    if scene_id == 'appendix':
        rendered = '<details><summary>Source register / new choices / dialogue audit</summary>' + rendered + '</details>'
    nav.append('<a class="nav-item" href="#'+scene_id+'">'+esc(title)+'</a>')
    scenes.append('<section id="'+scene_id+'"><h2>'+esc(title)+'</h2><p class="subtitle">'+esc(subtitle)+'</p>'+rendered+'</section>')

page = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What the Giants Guard — B-Team GM Runsheet</title><style>__CSS__</style></head><body>
<nav id="sidebar" aria-label="Scenes"><h1>What the<br>Giants Guard</h1><p class="badge">B-TEAM · 8 AP · GM ONLY</p>
<button id="quick-roll">Quick d20</button><output id="roll-result" aria-live="polite">Ready</output>
<details class="tools"><summary>Stat checks and session notes</summary><div class="roller-widget">
<label>Character's own TN<input id="roll-tn" type="number" value="12"></label><label>Difficulty<select id="roll-difficulty"><option value="4">Very Easy +4</option><option value="2">Easy +2</option><option value="0" selected>Standard 0</option><option value="-4">Hard −4</option><option value="-6">Very Hard −6</option><option value="-8">Nearly Impossible −8</option><option value="-14">Impossible −14</option><option value="-20">Mythic −20</option></select></label>
<label>Mode<select id="roll-mode"><option value="normal">Normal</option><option value="advantage">Advantage</option><option value="disadvantage">Disadvantage</option></select></label><button id="roll">Roll check</button></div>
<button id="expand">Open all branches</button><button id="collapse">Close branches</button><button id="reset">Reset combat</button>
<label for="notes">Session notes / testimony / actual loot</label><textarea id="notes" placeholder="Names · choices · evidence · rescued people · recovered coin"></textarea><output id="save-status" aria-live="polite"></output><button id="export">Download notes + state</button></details>
__NAV__</nav><main><header><p class="badge">FIVE-PLAYER TABLE EDITION · 12 OCTOBER 2026</p><h1>What the Giants Guard</h1><p class="subtitle">Whiterun → smoke break → Hearthfeld → ridge → pines → all outcomes</p><p>5 PCs · Adept, 8 AP · Giant 600 HP (2 × 300) · Hrodulf 200 HP / offer at 66.</p><p>1,200 gold each on full recovery is TOTAL session acquisition. Fresh session: Reset combat applies tonight's values and keeps notes. Existing saved combat remains intact.</p><p class="status">Blue: read aloud. Gold: NPC dialogue. Maroon: GM-only. Folded branches: choose the actual outcome. New prep and local rulings are identified in the appendix; original RTF unchanged.</p></header>__SCENES__</main><div id="toast" role="status" aria-live="polite" hidden></div><script>__JS__</script></body></html>'''
page = page.replace('Blue: read aloud. Gold: NPC dialogue. Maroon: GM-only. Folded branches: choose the actual outcome.', 'Read the blue blocks in order, including speaker-labelled dialogue. STOP bars hand the scene to the players. READ WHEN bars gate conditional passages. Gray/maroon text and rules are GM-only. Choose the actual branch.')
page = page.replace('</header>', '<a class="begin-run" href="#arrival">START HERE — complete opening</a></header>')
page = page.replace('__CSS__', (ROOT/'giants_console.css').read_text(encoding='utf-8')).replace('__JS__', (ROOT/'giants_console.js').read_text(encoding='utf-8')).replace('__NAV__', ''.join(nav)).replace('__SCENES__', ''.join(scenes))


class ValidateHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.external = [], [], []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if attrs.get('href', '').startswith('#'):
            self.links.append(attrs['href'][1:])
        if tag in ('script', 'link') and (attrs.get('src') or attrs.get('href')):
            self.external.append(attrs)


check = ValidateHTML()
check.feed(page)
assert len(scenes) == 19
assert len(check.ids) == len(set(check.ids)), 'Duplicate element IDs'
assert all(x in check.ids for x in check.links), 'Broken scene links'
assert not check.external, 'Not self-contained'
assert not re.search(r'__[A-Z]+__', page), 'Unreplaced template'
assert original_hash == hashlib.sha256(ORIGINAL.read_bytes()).hexdigest()
DELIVERABLE.write_text(page, encoding='utf-8')
for filename in ('WHAT_THE_GIANTS_GUARD_RUNSHEET.html', 'B_TEAM_WHITERUN_RUNSHEET.html'):
    (ROOT / filename).write_text(page, encoding='utf-8')
print(f'Built 19 sections, {len(check.links)} valid internal links, {len(page):,} characters. No external assets.')
print(f'Original RTF SHA256 unchanged: {original_hash}')
