# Scene 22 — pickup and mechanics review

Working review, 2026-11-06. Covers review items 1–3 only. No changes to
character decisions, endings, narrative canon, or the app. Historical working
notes remain intact. Proposed corrections below have not been applied to the
module, player brief, or runsheet.

## Sources and authority

- Actual play: Chapter 31 raw transcript, attachment
  `C:/Users/fbrown/.codex/attachments/20fe87e2-ac3e-4f3f-9f57-7ba629190005/pasted-text.txt`.
  Character offsets below are approximate zero-based search locations in that
  file, not timestamps. The transcript is noisy and speaker labels unreliable.
- Narrative: `Toryggs legacy/The Narrative/chapter 31.txt`.
- Locked anchor design: `scratch/SCENE 22-23 PREP (working)`.
- Encounter references: `Toryggs legacy/Adventure modules/choice gate 3/`:
  `FIRE_B_module.md`, `FIRE_B_SESSION_RUNSHEET.html`,
  `JASPER_PLAYER_BRIEF.md`, `JASPER_PLAYER_DASHBOARD.html`.
- Mechanics: root `players guide`, root `Spell list`,
  `GM Guide/Reference tables`, `Toryggs legacy/legendary difficulty`.

Played rulings are recorded as played. A general rules discrepancy is not
permission to undo a completed turn or retroactively spend a resource.

## 1. Reconstructed pickup

### Turn boundary

Jasper has completed his second turn. The GM explicitly allowed that turn to
finish before stopping. Resume after it; do not give him another fresh turn.
Orion appears next from the observed sequence:
Jasper -> Orion -> Saijah -> Davinia/Bjorn -> Alfonso/Ylva/Mila -> Jasper.
That next-actor assignment is a sequence inference, not a spoken final call.
Preserve the existing initiative rather than rerolling it.

The ritual remains active. No anchor destruction is recorded. GEAR's decision
remains unresolved. Gaelen continues speaking and working; he does not attack.

### Known battlefield and resources

- Davinia is driving. Ebonyflesh was cast before entry. Jasper's last Lightning
  Bolt drained 4 FP from her; physical HP damage was absorbed at the table.
- Orion used his horn diagnostically on Gaelen. This did NOT establish an
  allied damage/stat song: transcript near character 106899 says, "Are we
  buffed right now or no? ... No. He tried to do reading on Galen."
- Nora cast Ebonyflesh. Her final damage resolution is discussed below.
- Bjorn received the two-faced sword. The initially discussed alternative
  weapon was corrected during play; do not equip him with both by inference.
- Davinia spent two telekinetic glove charges on the collision with the anchor.
- Alfonso cast Ebonyflesh on Mila. The table explicitly accepted DR 16 + 8 =
  24, despite the ordinary spell's unarmored condition. Preserve that played
  ruling for this pickup rather than silently removing eight DR.
- Mila has 4 HP and successfully cast Flames with a complication. The spell
  struck an assistant and failed to penetrate its DR. That proves neither a
  specific assistant HP pool nor a complete assistant stat block.
- Alfonso's skeleton scattered in the final Fire Storm resolution. Reforming
  is a Minor Action under the ruling given in this session; it has not yet
  happened after that blast.
- Jasper cast Daedra Flesh: physical DR 50, spell DR 51 under his current
  brief. Dragonhide was not recorded as cast.
- Jasper summoned the needle swarm. Davinia's lodged needle was subsequently
  removed during the resisted pull. Do not resume with that needle still in her.
- Jasper used triple Tempo on both of his turns. The transcript does not
  establish that either 20-HP cost or the Hard roll penalty was actually tracked.
  Do not manufacture an exact current HP by deducting them retrospectively.
- Jasper drank TWO 16-FP potions on his final turn. At approximately character
  112624: "I have four of each ... At the 16 restore level," followed by the
  first drink and "can I drink another? ... Yeah."
  Recorded remaining stock: two FP potions, four HP potions.
- Jasper activated Master of Elements on that turn. It is spent, not available
  for a fresh activation at the pickup. Its one-round benefit needs its existing
  duration tracked; do not turn it into an unlimited encounter effect.
- His final sequence was Fire Storm centered on Saijah, Lightning Bolt on
  Davinia, Incinerate on Saijah and Ylva, and a final move. Record those targets
  as played; see the separate general spell discrepancies below.
- No confirmed use of Spell Absorption, the Master Alteration reaction,
  Unmaking, Avoid Death, or Ancestor's Wrath was found in this combat sequence.

### Important correction: Nora

Chapter 31:338 says, "Nora went down in the fire."

The transcript later corrects the preliminary damage calculation. Near
character 116992: "She not wearing armor. Her DR is 16 ... 15? ... don't waste
your don't waste it yet ... she's safe. So she's 17."

The last table resolution supports Nora being safe after DR, rather than
remaining downed. The proposed defensive power was not clearly spent; the GM
said not to waste it. Her exact remaining HP is not recoverable from this
exchange. This is a narrative correction to approve, not evidence for assigning
her a fresh maximum HP pool.

### Damaged anchor ledger

All recorded attacks below were directed at the same anchor. Its letter on the
HTML tracker cannot be recovered from the text.

1. Saijah: 32 damage; the table explicitly allowed it to ignore DR.
2. Davinia: Jasper intercepts her mace attack. She uses two glove charges to
   drive him into the same anchor. The GM calls 24 collision damage. Near
   character 95396: "that's 24 damage? Yep ... I gotta report that damage.
   That was the same one that Saju shot? Yes."
3. Bjorn: Running Shoulder 10 does not penetrate; sword damage is called as
   20; the final jab, adjusted to 10, also does not penetrate. The sword's
   split-hit treatment is not resolved cleanly in the spoken damage tally.
4. Ylva: 11 damage, explicitly reduced to one. Near character 106899:
   "11? 11, one gets through."

Certain net damage: 32 + 1 = 33. Collision and sword damage must not be deducted
twice or silently treated as post-DR values. If the collision was 24 raw and
the sword was a single 20-damage instance, damage totals 57 and leaves 243 HP.
If the collision's 24 was already net, that interpretation leaves 233 HP.
If the sword was two 10-damage instances, DR 10 applies to each; with a raw
24 collision the anchor instead has 253 HP. These are conditional calculations,
NOT recovered saves. Other unspoken modifiers could further change the tally.

No other anchor has recorded direct attack damage. Do not assign AoE damage to
anchors that the GM explicitly exempted from the played Fire Storm.

### Values still unrecoverable

Exact current HP/FP for most participants; Jasper's exact FP and HP; which
letter labels the damaged anchor; exact map squares; remaining durations of
pre-entry Invisibility; the final assignment of every early Tempo die; the
alarm's remaining real-world timer. HTML starting defaults are not a save.

The runsheet's combat controls send current values to an optional advisor
endpoint; the inspected code does not provide a localStorage restore for
those combat fields. Jasper's separate dashboard does save HP/FP, round,
defense, notes and log under `jasper-dashboard-v8-*`. Browser storage has not
been inspected or altered in this review. Therefore a saved browser value
has not been recovered and must not be claimed as recovered.

## 2. Encounter reference reconciliation

### Settled source priority

The locked working design and current runsheet agree:

- Five anchors, each 300 HP / DR 10.
- Three destroyed disrupts the ritual.
- The Hard Might wrench is removed.
- Orion's counter-note: Hard Magic (-4), 100 damage to one anchor, ignoring DR.

Runsheet:1793: "Each has 300 HP and DR 10 ... 100 damage, ignoring DR ...
The removed Hard Might wrench is not available."

The prose module:1928 still says "25 HP, DR 10" and permits the removed
Hard Might wrench. Its counter-note also reads as an immediate crack rather
than the locked damage effect. These three instructions need replacement
with the existing locked design, not a new balance decision.

The old nine-HP Jasper question in the working notes is superseded by the
current brief's 1,000-HP design. Preserve it as historical planning rather
than reopening it as a present decision. Do not add standard boss phase
bars, villain attacks, or a second HP multiplier on top of the bespoke build.

### Tempo: apparent contradiction resolved

The six-minute alarm and start-of-turn rolls are different mechanisms.
Module:745 explicitly states both: the alarm changes the active weather
table; "every character rolls d20 TEMPO at the start of their turn on the
active table." They are not alternative schedules.

Zone 3: Frozen 1–4; Dragging 5–8; In Step 9–12; Quickened 13–17;
Unmoored 18–20. Natural 1/20 also invokes the secondary horror table.
Dragging grants Major OR Minor. Unmoored grants a full extra turn.
Jasper's purchased personal Tempo is a separate bespoke choice.

The original module also weakens the weather with each anchor destroyed.
Keep that alongside the three-anchor disruption condition; do not erase
the intermediate reward by treating three down as the only mechanical change.

Character offers, patron decisions, GEAR, and escape/aftermath prose remain
reserved for review items 4 and 5. This audit does not rewrite them.

## 3. Jasper and assistant mechanics

### Destruction costs and damage

`players guide`:298: "The FP cost of all your Destruction spells is reduced
by 2." Line 297: "All of your Destruction spells deal +1 damage."

Current brief/dashboard omit or misapply those perks. Correct future reference:

| Spell | Base FP -> Jasper FP | Immediate damage before target modifiers |
| --- | --- | --- |
| Incinerate | 9 -> 7 | 12 + 1 = 13; Burning 3 for 3 turns |
| Lightning Bolt | 3 -> 1 | 2 + 1 = 3 shock; 4 FP damage |
| Fireball | 6 -> 4 | 10 primary / 5 splash; Burning 1 for 3 turns |
| Fire Storm | 18 -> 16 | 31 inner; outer damage requires half-damage rounding |

Fire Storm's outer-band rounding is not resolved here. Do not invent a
rounding convention. Do not automatically increase every Burning tick when
applying a flat spell-damage perk without an explicit supporting rule.

Necromage adds +2 harmful spell damage against undead (`players guide`:304).
Apply by actual target; it is not a blanket +2 against the whole party.
Master of Elements temporarily makes Destruction free; this does not make
Alteration or needle-swarm activation free.

### Spell delivery and defenses

- `Spell list`:41 makes Fire Storm self-centered and costs Major + Minor.
  The played remote center and ally/anchor exemptions are session rulings,
  not the generic spell text. The dashboard must distinguish that exception
  from a universal targeting privilege.
- Incinerate is a single-target spell in the source. The last turn hit two
  people without a clearly declared augmentation. Preserve those completed
  hits; do not silently grant free two-target Incinerate on all future turns.
- Daedra Flesh costs 25 FP, replaces Ebonyflesh, and reaches physical DR 50
  through Mage Armor. It does not stack with Ebonyflesh. Dragonhide, if later
  cast, adds 10 for three rounds. No such cast is recorded at this pickup.
- Magic Resistance is permanent +1 spell DR (`players guide`:311). Jasper's
  unbuffed spell DR is therefore 1, although his dashboard sets it to 0.
- Stability gives enemies Disadvantage resisting Jasper's Alteration
  (`players guide`:312). The targeting cards need that instruction.
- Keep the automatic Atronach Stone absorption and the rolled Master
  Alteration reaction separate. The latter explicitly refunds base FP.
  Mark their usage separately; one shared "absorption used" flag is insufficient.
- Unmaking's free stolen cast needs a declared action slot before future use.
  The brief does not establish that it is a Bonus action. Do not grant one by
  interpreting "free" as free action economy rather than zero FP.

### Dashboard implementation findings

These are encounter-sheet findings, not authorization to resume app work.

- `setTempo` blocks 4x after 4x, but still permits 3x. The brief caps that
  next turn at 2x, so the guard needs to reject either level above 2.
- `load` restores HP/FP/defense but does not restore the chosen Tempo display.
  A reloaded screen can show 1x while stored turn-selection keys prohibit a
  new choice. Restore display and choice state together.
- `markAbility` logs use but does not enforce per-combat/per-adventure limits.
  Master of Elements also does not automatically change casting-button costs.
  Those controls are manual annotations, not reliable effect automation.
- `addTarget` creates lodged-needle rows only in the DOM. Reload loses them.
  An empty list after reload does not prove all needles were removed.
- `useAbility` correctly rejects unaffordable FP costs. It does NOT silently
  clamp them to zero; that suspected bug is disproved by the code.
- Hollow Heart explicitly has no FP cap. Preserve that bespoke exception.
- The reset wrapper clears the personal Tempo keys. Reset behavior should
  not be described as leaving those particular keys behind.

### Dawn assistants: genuinely unfinished reference

Runsheet:1834 labels its numbers "not locked by you": 18 / 16 / 14 / 8,
HP 160, Damage 33, DR 16, from the Master TL1 row. Those are a valid table
row, not a finalized assistant build. Do not multiply them by Legendary again.

The sheet still needs an explicit stat-to-attribute assignment, actual attack
or spell profile, FP if needed, action cost and range for interception, and
the relationship between maintaining a station and spending actions elsewhere.
Four tracked stations do not independently prove the final headcount.

Actual play only establishes that an assistant absorbed Mila's six-damage
Flames and that the assistants maintain/protect the working. It does not
authorize treating every assistant as a fully equipped Master combat caster.
Do not silently promote the provisional row into locked canon. This remains
an encounter-design gap after the rules audit, distinct from items 4 and 5.

## Review status

Items 1–3 have a sourced reconstruction and discrepancy report. Exact live
numbers are only partially recoverable from the transcript. No final numerical
save has been fabricated. No canonical prose or encounter numbers were changed.
The mechanical corrections and assistant build remain to be applied/approved;
the encounter is not being certified ready on the strength of this report.
