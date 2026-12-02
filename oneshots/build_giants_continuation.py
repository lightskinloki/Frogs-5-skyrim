"""Build only the new, standalone continuation. Never run the old builder.

The old renderer's definitions are loaded through a restricted AST selection;
none of its executable build/output statements is evaluated. Source, CSS and JS
remain local build inputs. The resulting HTML needs no other files at the table.
"""
from pathlib import Path
from html.parser import HTMLParser
import ast
import hashlib
import re

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'WHAT_THE_GIANTS_GUARD_CONTINUATION.txt'
DEST = ROOT / 'WHAT_THE_GIANTS_GUARD_CONTINUATION_RUNSHEET.html'
PRESERVE = [ROOT / n for n in ('what the giants guard.rtf',
    'WHAT_THE_GIANTS_GUARD_MODULE.txt', 'WHAT_THE_GIANTS_GUARD_RUNSHEET.html',
    'B_TEAM_WHITERUN_RUNSHEET.html')]
before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in PRESERVE}

# Reuse the read renderer and tracker markup without triggering old outputs.
tree = ast.parse((ROOT / 'build_giants_runsheet.py').read_text(encoding='utf-8'))
names = {'esc', 'inline', 'read_sequence', 'render_lines', 'paragraph',
         'tracker', 'companion', 'render'}
selected = [n for n in tree.body if
    isinstance(n, (ast.Import, ast.ImportFrom)) or
    isinstance(n, ast.FunctionDef) and n.name in names or
    isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'HIRT' for t in n.targets)]
ns = {}
exec(compile(ast.Module(body=selected, type_ignores=[]), '<renderer definitions only>', 'exec'), ns)
esc, inline, base_render = ns['esc'], ns['inline'], ns['render']

COMMON = '''RULE: TURN / DAMAGE / RESCUE PACKET -- INLINED HERE
Initiative: d20, lowest first; tied actors reroll. One Major + one Minor per turn; off-turn Bonus reactions and own-turn Free actions keep their actual ability text. Minor move: any location on the field; melee reach5ft; Prone standMinor. Disengage: Major Standard Might shove / Agility slip / Guile feint, then Minor move; success avoids the free attack, failure still moves but permits it. Target's actual reach must be respected.
Roll against own stat plus difficulty, not a GM-set player TN. Natural1 critical; underTN success; equalTN success with complication; over failure; natural20 catastrophe. Resistance equality still avoids its resisted effects. Advantage lower of two; Disadvantage higher. Opposed own-stat rolls: one succeeds wins, both successes lower die wins, ties reroll, both fail hold.
Melee Might, ranged Agility, spell Magic plus actual FP. Add flats first, then ADD the multipliers together into ONE Total Multiplier (THE ADDITIVE MULTIPLIER LAW: a x2 on a x2 is a x3, never a x4; never apply a multiplier to the running total), subtract effective DR from each hit, minimum0. Natural1 doubles attack damage; no extra critical multiplier on save-based hazards. Enemy attack equality hits but Exposes attacker: next attack against it Advantage. Enemy natural20 misses, next attack Disadvantage. These complications are local edition rules.
Sunder Major melee: hit causes no damage and permanent DR-1; natural1 also1damage; natural20 next attack Disadvantage. Power Attack Major:3FP adds2damage (stackable per actual perk). Dodge Minor:2FP, next enemy attack Disadvantage. Brace Minor with actual shield:2additionalDR against next hit. Shield Bash Major2FP Might: hit Staggers, target loses next Major. Stagger does not suppress a separate Villain Action; Paralysis prevents actions while effective.
At0HP or below unconscious, track negatives. Heal above0 before end of next own turn or dies (existing local edition fallback). Adjacent ally Major gives actual potion or healing spell; real resources and deficit matter. Major Standard Guile bandaging pauses deadline unconscious; equality consumes cloth, failure leaves deadline, natural20 adds no injury. Drinking your own potion is a Minor; administering one to a downed ally is that ally's rescuer's Major. ordinary Healing8HP, Minor Healing4HP, Grand Healing16HP only if actually carried. No automatic inventory or resurrection. Hirt's specific Avoid Death takes precedence only if actually present. Explicit instant-death abilities retain their own rules.'''

GIANT = '''RULE: BURIAL GUARDIAN -- FIVE-PLAYER BALANCE UNCHANGED
Might18 | Agility12 | Magic8 | Guile16. Two300HP bars,600total. DR14 first /10second before permanent Sunder. Basic/custom moves0FP; no invented FP abilities. Keep actual HP/DR/phase if already damaged.
Club Major, Might18, reach5ft:26physical, critical52. Equal18 hits but Exposes it for next attack Advantage; natural20 misses/next attack Disadvantage. It attacks the actual threat; Hidden PC's successful escape remains valid.
Groundbreaker Major: all within5ft Standard Agility(0). Failure Prone+13physical, DR applies. Resistance equality succeeds but drops a loose held object instead of Prone/damage. No extra attack roll.
Grief-Quake Villain: end of every second PC turn DURING actual hostile combat, carry count across rounds; no NPC turns counted. All within20ft Hard Agility(-4), failure Prone+8physical, DR applies. Equality resists and stumbles without Prone. No end-round bonus quake; no automatic quake during peaceful examination. Paralysis blocks it while effective.
First bar0: discard overflow of that hit, clear temporary statuses, retain permanent Sunder. Second starts300HP, baseDR10. Remaining hits of a multi-hit action can strike new bar. Major standing-stone strike now32physical/crit64, ignores2DR per hit. Groundbreaker13 and quake8 unchanged. No free transformation attack.
Read on phase break: The giant drops the club and grips a standing stone with both hands. Turf tears around its base as it pulls the stone free and raises it across its shoulders.
Final bar0: defeated, no more villain actions. Read: The stone falls from the giant's hands. It drops across the disturbed turf beside the graves. Use the club instead if an explicit instant-kill effect defeated it in its first form. No coin/pick/captive rescue awarded for giant death.
Stopping the display, withdrawing, and respecting the graves can end aggression as described in this scene. If the players commit to damaging combat, it fights at full strength. Retreat works by actual movement; it stops pursuing once the boundary is clear. It does not run to the pine camp. No bar regeneration or replacement guardian by fiat.'''

PINES = '''RULE: PINE CAMP -- FIVE EXISTING ENEMIES, AT MOST TWO RESCUED ALLIES
Hrodulf: M17/A15/Magic8/G12, HP200, DR11. Major pick20physical/crit40, ignores2DR PER HIT. No phase bars, Villain Actions, or new FP pool. Protects haul, negotiates below66HP if conscious. Bury the Lead Major0FP, range20ft: Hard Agility(-4) resistance, failure Blinded (attacks Disadvantage) through end of target's next turn. Equality resists while wiping eyes, no blindness. No additional damage/attack roll.
Four Barrow-Pickers: each M16/A14/Magic8/G12, HP70, DR7. Major sword13physical/crit26, Minor move/brace only with actual shield. Fight in pairs when possible; at two or fewer active, surviving crew attempt retreat on actual turns. No free disengage. Loot Steel Sword base6, Finesse+2base on crit beforex2; studded armorDR1/+1maxHP, not scaled NPCDR7. No extra purses outside4,000budget.
Torsten and Runa: each M16/A14/Magic8/G12, HP70/DR7 before actual injury. Major melee13physical/crit26 only after free, rearmed, and invited. Minor move anywhere/draw/brace with shield supplied. Their weapons/armor are their own. No automatic first attack or third ordinary combat ally.
Eydis: HP70/DR7, same array only if endangered; seeks shelter, no new attack routine. Ankle: she cannot cross ground unaided; a helper spending their own Minor moves her with them, but carrying her occupies both hands. Actual restorative treatment may resolve injury. HP is not proof an injured ankle works; no automatic cure for winning.
Rest only when actually secure: Short1hour -> halfmaxHP/FP roundeddown/capped, fieldDRrepairmaximum2; Long8hours -> fullHP/FP/once-per-adventure refresh under existing edition. No rest revives dead or resets enemies.'''

SPELL_LINES = (ROOT.parent / 'Spell list').read_text(encoding='utf-8').splitlines()
SPELL_NAMES = {'Magelight', 'Detect Life', 'Detect Dead', 'Clairvoyance',
    'Muffle', 'Invisibility', 'Fear', 'Calm', 'Fury', 'Courage',
    'Raise Zombie', 'Reanimate Corpse', 'Revenant', 'Banish Daedra',
    'Healing', 'Fast Healing', 'Heal Other', 'Healing Hands', 'Grand Healing',
    'Fireball', 'Lightning Rune', 'Ash Shell', 'Paralyze'}
SPELL_CARD = 'RULE: SPELLS AT THIS POINT OF USE -- SOURCE: SPELL LIST\n'
SPELL_CARD += '\n'.join(line for line in SPELL_LINES if any(line.startswith(name+' (') for name in SPELL_NAMES))
SPELL_CARD += '''
Major casting unless the spell/perk explicitly changes it: spend actual FP, roll own Magic. A listed target resistance is a separate roll against its own stat; equality resists. An area/save spell has no attack critical damage. Known school/tier and purchased abilities still govern access; this reference grants none.
Boss clarification (Spell list opening): non-boss wording means a lesser effect on bosses, not an invalid target. NEW LOCAL ruling for this guardian: Calm4FP, cast Magic then giant Guile16 resistance; on failed resistance it holds the boundary non-hostile through the end of its next turn, rather than two rounds; damage against it ends this effect. Grief-Quake is not used during that non-hostile interval. Fear4FP, cast Magic then giant Guile16; failed resistance spends its next Minor moving away from caster along the grave boundary, retaining its Major, rather than losing the entire turn. If every safe route is blocked, it spends that Minor holding back. These are new reduced effects, not claimed existing spell wording. They create a chance to disengage, not a three-day agreement. Other bosses/spells require their actual properties; do not invent a general immunity.
Conjuration baseline: encounter duration unless noted, one active summon/reanimation unless a perk changes it. Preserve the already-accepted multi-body demonstration and paid resources; do not delete granted bodies retroactively. New casts follow actual perks/limits. These bodies have no restored human memories or automatic testimony. Zombie: M12/A6/Magic6/G6, HP12/DR2, slam4 Might; mind-affecting/fear immune. Reanimated Corpse: M14/A8/Magic6/G8, HP25/DR4, weapon6 Might, same immunities. Revenant: M15/A10/Magic8/G10 HP35/DR8 weapon12 Might; once, start of next turn after0HP rises M7/A5/Magic4/G5 HP17/DR4 weapon6 Might. Use the version actually cast, not the living mercenary profile. No new FP pool or ability is granted to a body.
Detect Life specifies through walls/obstacles for the scene, preventing surprise by living enemies; the source supplies no numeric radius. Do not invent a small radius to hide this camp. It distinguishes life signatures, not captor/allegiance or names. Magelight illuminates30ft and lasts the scene; it does not translate a message.
Illusion is mental, not a generic physical hologram. A player needs a spell that actually supplies a proposed sensory effect. A good mundane distraction is still valid without a new spell. Their own documented reaction/stealth perks remain usable off-turn according to their text.'''

MAP = '''<figure id="map-camp" class="rules"><h3>GM CAMP SCHEMATIC — NOT A SCALE GRID</h3>
<svg viewBox="0 0 660 390" role="img" aria-label="North lookout, central sorting table and Hrodulf, west coal pit, east captive stake and guard, farther east weapon rack, south sorter, riverbank beyond the clearing">
<g fill="none" stroke="#66806d" stroke-width="2"><rect x="55" y="35" width="560" height="270" rx="28"/><path d="M330 0V65M330 300V360"/><path d="M15 355 Q160 325 330 360 T650 350" stroke="#58a6ff" stroke-width="14"/></g>
<g fill="#e6edf3" font-family="Segoe UI,sans-serif" font-size="15" text-anchor="middle">
<text x="330" y="24">NORTH / RIDGE PATH</text><text x="330" y="82">Lookout</text>
<text x="185" y="166">Coal pit</text><text x="330" y="148">Table / Hrodulf</text><text x="330" y="169">Sacks + chest</text>
<text x="480" y="148">Stake / 3 captives</text><text x="480" y="169">East guard</text><text x="570" y="210">Weapons</text>
<text x="405" y="217">Carrier ↔ table</text><text x="330" y="265">Sorter</text><text x="330" y="325">SOUTH / RIVER APPROACH</text><text x="330" y="385">Riverbank: 5-foot drop, knee-deep water</text></g></svg>
<figcaption class="status">Same four crew, not extra enemies. Table center; coals10ft west; stake20ft east; rack10ft beyond stake; north lookout25ft; sorter20ft south. River30ft beyond clearing. Carrier follows the printed work routine.</figcaption></figure>'''


def render(block):
    if block.startswith('RULE: '):
        # Rules/provenance are explicitly private. The legacy paragraph
        # parser searches inside prose and can mistake e.g. 'HP: "..."'
        # in a source quotation for a speaker. Never parse dialogue here.
        first, *lines = block.splitlines()
        return '<div class="rules"><h3>' + esc(first[6:]) + '</h3>' + ''.join(
            '<p class="gm-text">' + inline(line) + '</p>' for line in lines
        ) + '</div>'
    if block == 'MECHANICS: giant':
        mechanics = base_render(COMMON) + base_render(GIANT) + base_render(SPELL_CARD)
        mechanics = mechanics.replace('<p class="gm-text">Read on phase break:', '<p class="gm-text">READ WHEN first bar breaks:')
        # Actual transformation/death lines must be blue, not buried in rules.
        spoken = ns['read_sequence']([
            'The giant drops the club and grips a standing stone with both hands. Turf tears around its base as it pulls the stone free and raises it across its shoulders.'
        ])
        death = ns['read_sequence'](['The stone falls from the giant\'s hands. It drops across the disturbed turf beside the graves.'])
        return mechanics + '<div class="gm-note"><b>READ WHEN:</b> First bar breaks. Only this result, not an automatic attack.</div>' + spoken + '<div class="gm-note"><b>READ WHEN:</b> Final bar reaches zero. Use club if it died in the first form.</div>' + death + base_render('TRACKERS: giant')
    if block == 'MECHANICS: pines':
        return base_render(COMMON) + base_render(PINES) + base_render(SPELL_CARD) + base_render('TRACKERS: pines')
    if block.startswith('BRANCH: '):
        first, *lines = block.splitlines()
        return '<article class="open-branch"><h3>' + esc(first[8:]) + '</h3>' + ns['render_lines'](lines) + '</article>'
    return base_render(block)


# Recursive companion rendering should use this wrapper too.
ns['render'] = render
parts = re.split(r'(?m)^## (.+)$', SOURCE.read_text(encoding='utf-8'))
nav, scenes = [], []
for heading, body in zip(parts[1::2], parts[2::2]):
    scene_id, title, subtitle = [x.strip() for x in heading.split('|')]
    blocks = [x for x in re.split(r'\n\s*\n', body.strip()) if x]
    rendered = ''.join(render(x) for x in blocks)
    if scene_id == 'approach':
        rendered += MAP + base_render(SPELL_CARD)
    nav.append(f'<a class="nav-item" href="#{scene_id}">{esc(title)}</a>')
    scenes.append(f'<section id="{scene_id}"><h2>{esc(title)}</h2><p class="subtitle">{esc(subtitle)}</p>{rendered}</section>')

css = (ROOT / 'giants_console.css').read_text(encoding='utf-8') + '''
.open-branch{border-top:1px solid var(--border);padding-top:14px;margin-top:18px}
.rules p{margin:12px 0}.rules{line-height:1.65}.gm-note{max-width:85ch}
.gm-text{max-width:85ch}.read-aloud{max-width:78ch}.read-aloud p{margin:12px 0}
.launch{border:2px solid var(--blue);padding:18px;background:var(--card);margin:18px 0}
.launch a{display:inline-block;padding:8px 12px;margin:4px;border:1px solid var(--blue);border-radius:5px}
.conditional-label{color:var(--gold)}#map-camp svg{width:100%;height:auto;background:#131d19}
@media print{details>*{display:block!important}.launch{border:1px solid black}}
'''
js = (ROOT / 'giants_console.js').read_text(encoding='utf-8')
# Same storage key preserves table state. There is NO startup reset or migration.
sidebar = '''<nav id="sidebar" aria-label="Scenes"><h1>What the<br>Giants Guard</h1>
<p class="badge">CONTINUATION · 5 PCS · 26 OCT</p><button id="quick-roll">Quick d20</button><output id="roll-result" aria-live="polite">Ready</output>
<details class="tools"><summary>Checks, saved notes, export</summary><div class="roller-widget">
<label>Own stat<input id="roll-tn" type="number" value="12"></label><label>Difficulty<select id="roll-difficulty"><option value="4">Very Easy +4</option><option value="2">Easy +2</option><option value="0" selected>Standard 0</option><option value="-4">Hard −4</option><option value="-6">Very Hard −6</option><option value="-8">Nearly Impossible −8</option><option value="-14">Impossible −14</option><option value="-20">Mythic −20</option></select></label>
<label>Dice<select id="roll-mode"><option value="normal">Normal</option><option value="advantage">Advantage</option><option value="disadvantage">Disadvantage</option></select></label><button id="roll">Roll check</button></div>
<label>Session notes<textarea id="notes"></textarea></label><output id="save-status" aria-live="polite"></output><button id="export">Download notes + state</button>
<button id="import">Import previously exported state</button><input id="import-file" type="file" accept=".txt,.json" hidden>
<button id="expand">Open optional panels</button><button id="collapse">Close optional panels</button>
<button id="reset">Reset combat — NOT for continuation</button><p class="status">Never reset played resources to start tonight. Export before moving between browsers.</p></details>__NAV__</nav>'''
header = '''<header><p class="badge">NEW LIVE CONTINUATION · 26 OCTOBER 2026</p><h1>What the Giants Guard</h1>
<p class="subtitle">Silver Fangs · The ridge, the robbery, and the harvest</p>
<div class="launch"><strong>TONIGHT: CONTINUE, DO NOT REPLAY OR RESET.</strong><p>Read 00 privately, then start at 01. Five-player balance unchanged. Every essential clue and conditional scene is expanded. Blue = words to speak; STOP = the players' floor; READ WHEN = use only that actual condition.</p>
<a href="#standoff">START PLAY — the standing stone</a><a href="#approach">Hideout approach</a><a href="#report">Report and rewards</a></div>
<p class="status">Giant 600 HP in two 300 bars; Hrodulf 200 HP. Existing browser saves are retained. The old opening and original adventure are preserved separately; this file is self-contained for the remaining session.</p></header>'''
import_js = r'''
(() => {
  const button=document.getElementById('import'), input=document.getElementById('import-file');
  button.onclick=()=>input.click();
  input.onchange=async()=>{
    const file=input.files[0]; if(!file)return;
    try{
      const raw=await file.text(), marker=raw.indexOf('TABLE STATE\n');
      const candidate=JSON.parse(marker>=0?raw.slice(marker+12):raw);
      if(!candidate || typeof candidate!=='object' || !candidate.actors || typeof candidate.notes!=='string')throw Error('No recognized exported table state');
      for(const actor of Object.values(candidate.actors))for(const [key,value] of Object.entries(actor))if(key!=='conditions' && !Number.isFinite(value))throw Error('Invalid actor value');
      if(!confirm('Replace this browser\'s current notes and combat with the selected export? Export your current state first if needed.'))return;
      localStorage.setItem('frogs5-giants-table-v2',JSON.stringify(candidate));location.reload();
    }catch(error){document.getElementById('save-status').textContent='Import failed; current state kept. '+error.message;}
  };
})();
'''

page = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What the Giants Guard — October 26 continuation</title><style>' + css + '</style></head><body>' + sidebar.replace('__NAV__', ''.join(nav)) + '<main>' + header + ''.join(scenes) + '</main><div id="toast" role="status" aria-live="polite" hidden></div><script>' + js + '</script><script>' + import_js + '</script></body></html>'


class Validate(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.links=[]; self.external=[]; self.stack=[]; self.hidden_reads=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if a.get('href','').startswith('#'):self.links.append(a['href'][1:])
        if tag in ('script','link') and (a.get('src') or a.get('href')):self.external.append(a)


check=Validate();check.feed(page)
assert len(scenes)==13, len(scenes)
assert len(check.ids)==len(set(check.ids)), 'Duplicate IDs'
assert all(link in check.ids for link in check.links), set(check.links)-set(check.ids)
assert not check.external
assert not re.search(r'__[A-Z]+__',page)
assert page.count('id="giant-phase"')==1
assert page.count('data-actor="giant"')==1
assert page.count('data-actor="hrodulf"')==1
assert not re.search(r'<details[^>]*class="branch"',page), 'Essential branch hidden'
assert not re.search(r'<b>HP:</b>', page), 'Source quotation parsed as dialogue'
for p,digest in before.items():assert hashlib.sha256(p.read_bytes()).hexdigest()==digest, p
DEST.write_text(page,encoding='utf-8')
print(f'Built {DEST.name}: {len(scenes)} sections; {len(check.links)} verified scene links; {len(page):,} characters.')
print('Original RTF, original module, old runsheet, and compatibility runsheet unchanged.')
