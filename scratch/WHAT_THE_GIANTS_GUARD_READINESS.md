# What the Giants Guard — ready-to-run table edition

Completed 2026-10-10; five-player rebalance and repeat audit 2026-10-12.
This is preparation, not a record of played events.

Open **WHAT_THE_GIANTS_GUARD_RUNSHEET.html** in any modern browser. It needs no
server, network, installation, or other file beside it. The old
B_TEAM_WHITERUN_RUNSHEET.html location contains the same complete adventure.

Five player characters tonight; new characters start at **8 AP (Adept)**. The Whiterun
opening takes 15–20 minutes, followed by the real smoke break and in-world skip.
Allow 2–3 hours for the job; the optional giant adds 20–30 minutes.

## Source checks

- Original RTF, line 24: “I want the field safe and the giants gone from it.”
  Field access, not killing every giant or rescuing all six, governs completion.
- Original RTF, line 55: “It stays at the ring”; “the giant is not present at
  the Barrow-Pickers' camp.” The two encounters remain separate.
- Original RTF, lines 67–69: “Four of his crew, plus three of the missing Gray
  Anvils”; “adding two allies.” Three captives, at most two ordinary combat allies.
- Original RTF, line 79: “Below roughly a third of his HP, he offers to split
  the grave-goods.” The five-player live cue is 66 HP; no precombat surrender assumed.
- Original RTF, line 92: “Damage 8, Sunder: ignores 2 pts of target DR.”
  The looted pick is not Hrodulf's scaled 20-damage NPC attack.
- GM's correction: 1,200 each is total session acquisition. The finished edition
  allocates 400 contract + 800 recovered robber coin each on full recovery.

All original files remain intact. New names, exact inventories, incident
connections, prologue dates, cash allocation, and local mechanical rulings are
identified in the table edition's appendix. They are authored prep, not recovered
campaign history. The source's ambiguous general downed procedure and competing
potion actions have explicit table rulings; they are not silently rewritten rules.

## End-to-end route audit

| Route | Playable close | Acquired cash per PC | Completion AP |
|---|---|---|---|
| Cooperating witnesses | Ten-day review, free city work, smoke break, broke-start montage, steward | 100 starting allowance; quest earnings separate | Not awarded for intro |
| Proven individual complicity | Two-night review and conditional release; same inquiry/skip/job | 25 starting allowance; quest earnings separate | Not awarded for intro |
| Plausible lie | Provisional account; corroboration before penalties; writ retained | Witness allowance unless actual evidence changes the ruling | Not awarded for intro |
| Goods restored, guardian alive, full coin recovered | Giant replaces objects; Sela resumes cutting; steward pays | 1,200 acquired | 1 |
| Restored without robber cash | Same field confirmation; no invented top-up | 400 | 1 |
| Giant only | Field clear; missing-company report still open | 400; no loot on giant | 1 |
| Both encounters, full cash | Carry actual expenditure between fights; field confirmation | 1,200 | 1 total, not per boss |
| Covert rescue only | Captives escape; field remains unresolved; partial report | 200 advance + any separately acquired loot | None automatically |
| Hrodulf split, field still unsafe | Exact objects and release terms; partial report | 200; relics unsold, no chest/pick | None automatically |
| Split plus giant killed / lasting field settlement | Demonstrated harvest access; bargain's actual release terms | 400; nominal 1,333-total relic quote is not cash | 1 |
| Player-built lasting alternative | Sela tests field access and coverage through harvest | 400 + actual recovered coin | 1 |
| Goods kept after giant killed | Field completion remains valid; desecration unrepaired | 400 + actual coin; no automatic relic sale | 1 |
| Retreat / unfinished attempt | Written partial return, preserved HP/resources/remaining time | 200 advance + actual loot | None automatically |
| Contract declined | Steward seeks another company; no forced acceptance | 0 | 0 |
| Defeat | Actual downed deadlines, retreat or captive breakout; no scripted revival | Actual retained/recovered resources only | None automatically |
| Court violence / flight | Explicit contingency fight; unresolved violence stays on-screen | No forced legal montage or steward summons | None automatically |

The branch bodies contain their read-aloud, responses, rolls, failures,
complications, and exits. Essential clues survive failed inspection. All six
mercenaries have names, locations, and available testimony. The third grave is
opened but unrobbed. A partial relic return does not resolve the entire theft.
No route grants unacquired money, automatic sales, a free extra boss award,
or a third ordinary captive fighter.

## Live controls

- Quick d20 is always accessible; expand **Stat checks and session notes** for
  the own-TN roller, difficulty, advantage/disadvantage, notes, and export.
- Enter damage **after DR**, one hit at a time, then click **Lose HP**. Guardian
  phase break discards that hit's excess, resets HP to 300, clears conditions,
  and lowers current DR by four while preserving permanent Sunder reductions.
- Click **A PC turn ended** only after a player turn. Every second click cues
  Grief-Quake; NPCs never advance it. A dead guardian produces no villain action.
- Hrodulf's low-health cue prompts the written split offer, not forced acceptance.
- Hirt's two cards share HP, FP, Temp HP, conditions, Burn, and Avoid Death state.
  Damage consumes Temp first; Equilibrium bypasses it; normal healing button adds
  Temp rather than true HP. Avoid Death can trigger and still leave him down.
- Direct numeric fields are manual corrections. They intentionally do not
  replay phase breaks or abilities; use Lose HP for automatic damage processing.
- Combat reset asks for confirmation and keeps session notes. Export downloads
  notes and current state as text. Browser storage is local, not cloud-backed.
  Export before closing; a storage warning does not disable the runsheet.
- Copy buttons include only player handout text. If clipboard permission fails,
  the text is selected for Ctrl+C. Printing expands branches and restores them
  afterward.

## Verification completed

Build validation: 19 scene sections, unique IDs, all internal scene links resolve,
no external CSS/JS, no unreplaced template markers. Both HTML locations match.

Headless Microsoft Edge tests passed: desktop 1440×1000 and mobile 390×844
without horizontal overflow; dialogue styling; natural 1/20, success, equal-TN
complication, failure; advantage/disadvantage; both phase outcomes and Sunder
retention; villain counter and dead-boss suppression; surrender cue; Hirt Temp,
FP, Equilibrium, surviving and unsuccessful Avoid Death; synchronized cards;
reload persistence; reset cancellation/confirmation; notes export; printing;
navigation; blocked-storage and blocked-clipboard fallbacks. No browser errors.
Desktop and mobile screenshots were visually inspected.

Original RTF SHA256, unchanged throughout this build:
`ce59e57ea6680df3f67dd6e305226b1e4ccd045fd6191f2914ac45a12e457410`

## Rebuilding

Editable source: WHAT_THE_GIANTS_GUARD_MODULE.txt. Layout: giants_console.css.
Behavior: giants_console.js. Full sourced Hirt card and rendering:
build_whiterun_runsheet.py. Run the Python script after changes, then
test_giants_console.cjs with the bundled Node runtime to repeat the browser tests.
The browser test uses installed Edge in an isolated temporary profile.

The earlier readiness claim is qualified by the subsequent story review:
the episode/local incident still needs a relative timeline anchor. Settlement
narration now has explicit living, conscious, freed, and present speaker conditions. Thalmor
interest is deliberately background and needs no encounter in this adventure.
Actual choices, rolled outcomes, player sheets, and expenditure belong to play.

## Harvest logic correction — 2026-10-12

Removed the unsupported three-day crop-expiry deadline. The existing guardian's
evening searches can trample more standing barley along its actual route;
damage is visible and incremental, not an unseen loss clock. Once access is
secured, cutting and gathering takes roughly three working days with the farm's
usual harvest help. Overnight rest remains possible. Earlier crop damage does
not reduce completion pay. Both generated HTML files were rebuilt from the text.

## Five-player pass — 2026-10-12

New balancing decisions, not changes to original source statistics:

- Guardian 540 → 600 HP, two 300 bars (+11.1% durability).
- Hrodulf 175 → 200 HP; offer threshold 58 → 66. Camp total enemy HP
  455 → 480 (+5.5%). Four diggers remain at 70 HP each.
- Damage, DR, stats, difficulties, phases, enemy roster and earned rescue allies
  unchanged. The optional boss remains the harder route. Its every-second-PC
  villain action already produces five triggers over ten PC turns; no additional
  end-of-round trigger or action is added.
- Five shares explicitly allocate 1,000 advance + 1,000 completion + 4,000
  robber coin = 6,000 full-acquisition total. Purse 300 + chest 3,700 = 4,000;
  relic value and Anvil personal money remain separate.
- Existing browser saves retain actual combat and notes. Use Reset combat for a
  fresh night's 300/200 starting values; confirmation preserves notes.

Repeated full route audit above: essential clue access, six Anvil whereabouts,
three captives/two fighters, guardian separation, actual field completion,
split/death/restoration narration, partial outcomes and reward accounting remain
complete. No scene prose or NPC dialogue changed in this pass.

Browser regression additionally tests five-PC round counter carry, exact
66-HP offer boundary, both new healing caps, old-save preservation, confirmed
reset into the five-player preset, and the alternate HTML entry point.
This verifies prep and console behavior, not a simulation of unknown PC builds.
