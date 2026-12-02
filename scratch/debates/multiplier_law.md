# DEBATE BOARD — THE MULTIPLIER LAW: additive, multiplicative, or something else — and what to do with what was already built

### How this board works
- This is a shared, append-only debate. Every pass, each participant appends ONE post under `## <name> — pass N`. Never edit or delete another post. Read the whole thread before posting.
- The last line of every post must be exactly one of: `VERDICT: SIGN v1` / `VERDICT: SIGN v1 + <amendment, <=15 words>` / `VERDICT: HOLD - <reason, <=15 words>`. If you agree with an amendment another participant already posted, copy their exact verdict line so the script can detect agreement.
- Do not aim for convergence. A principled HOLD is a valid outcome. If you change your verdict, name the specific argument that changed it.
- This decides a real ruling for a real, running campaign, and the human asking is the GM who wrote the original law. He is NOT a neutral party: v1 below is his proposal. The board is only useful if you genuinely try to break it. Do not soften a real objection to spare him; a HOLD that stops a bad ruling is worth more than a polite SIGN.
- Every factual claim below is checkable in the project files (paths at the end). Do NOT edit any file except this board.

### What the system is (for context)
FROGS 5 — a custom Skyrim tabletop system, NOT D&D. d20 roll-under the character's OWN stat: low rolls are good, a natural 1 is a Critical Success, a natural 20 a Critical Failure. The GM never sets a target number; there are only difficulty modifiers on the roller's own stat. Damage is flat numbers — no damage dice. HP and FP are small (starting PCs 8-13 HP; a max-level legend might reach a few dozen). DR (damage reduction) is subtracted from every hit individually. Enemies have HP, DR, and sometimes a damage-type vulnerability that DOUBLES that damage type. A turn is one Major + one Minor action, plus off-turn Bonus actions. Artifacts ("patron gifts") are rare, GM-granted, and always carry a permanent cost.

### THE QUESTION
Which stacking rule should this campaign run on:
- **A. THE ADDITIVE MULTIPLIER LAW (today's canon):** add all flat bonuses into a Base Hit first; then add every active multiplier together into ONE Total Multiplier and apply it once. x2 + x2 = x3. x3 + x2 = x4. DR subtracted last.
- **B. Multiplicative (the reading that quietly survived in parts of the docs):** x2 × x2 = x4, × x2 = x8 — exponential.
- **C. Something else** — a hybrid, a category split, a stacking resource cost, or a cap.

...and what, if anything, must change in content that was already built while the GM believed the table ran additive but the documentation said both things in different places?

### Why this is live (the incident, the drift, the stake)
- The law exists because of a real incident in this campaign: at level 5, a player character ("Kyboh") claimed roughly 320-330 damage in one hit from a chain of perks/multipliers plus a crit, then refused to show his math. The GM's estimate of the legal ceiling at that level was **<=100**, and the absolute max one-turn damage at max level with every stack he could imagine is **~400** (his figure). The 320 number reconstructs cleanly as Base × 2 × 2 × 2 × 2 — four doublings, i.e. exactly the exponential chain.
- He wrote THE ADDITIVE MULTIPLIER LAW after that night, as the system's foundation. But it was only partially documented: the GM-side files carried it in two wordings, an old multiplicative example survived in a difficulty module and in NPC sheets, and **the players guide — the only document players read — never stated any stacking rule at all.** During a later rules dispute the GM's own assistant quoted the stale multiplicative reading as authoritative. Yesterday (2026-10-27) the law was written into the players guide and every stale contradiction in the campaign folder was fixed. So "which rule were we actually playing?" has no clean historical answer; the GM is asking this board to settle it forward-looking, not backward.
- **Actual table exposure so far:** the party currently holds exactly ONE damage multiplier — Saijah's greatbow (x2, dragons only) — and no dragon is in the current fight. Kyboh's x2 Titan Gloves belong to a player absent ~10 chapters. The remaining "doubles damage" artifacts planned for the party have NOT been handed out yet. **No player has yet had a stacked-multiplier hit that either rule would change.** Deciding now costs no player anything; deciding after the artifacts land takes something away from someone who already holds it.
- **The live fight this week:** Gaelen + Jasper (Choice Gate 3). Jasper: 1,000 HP, DR 0 until his Daedra Flesh comes up then DR 50. Five ritual anchors at 300 HP / DR 10 each (break three to win the room). Gaelen: 40 HP, never attacks. Zero damage multipliers on either side — with one exception: a Dagon-warped frost troll on the mountain whose fire damage is DOUBLED, so a fire CRIT on it is the single place in this gate where the two rules diverge (x3 additive vs x4 multiplicative; a 25% trim).
- **Content already built under the ambiguity:** a boss at roughly 2,000 HP is being designed for a level-10 party; Alduin's finale is being planned around ~10,000 HP with phase bars and DR as the difficulty valve (both are working figures from the GM, not yet committed to a module). His worry is simple: if everything was sized for multiplicative spikes, does additive leave the party unable to kill these things — or was the multiplicative spike never real, and the HP already right?

### THE HARD SUB-QUESTIONS (answer each explicitly; they do not all need the same verdict line)
1. **Which rule** — given that no player has been affected yet, and the GM must defend the choice at a table of players who will naturally look for the strongest legal reading? Steelman B before dismissing it.
2. **If additive stands:** does any existing or planned HP need rescaling? Show the arithmetic: rounds = HP ÷ (party gross damage per round − DR × hits per round). Do it once for a normal round (0-1 multipliers) and once for a nova round (2-4).
3. **Is a cap needed?** The GM has explicitly rejected "cap at 2 multipliers" as unacceptable. Is "the additive law is the cap" sufficient (four stacked sources reach x5), or is a different guard needed (limited sources? unique effects? one artifact per effect type)?
4. **Is there a defensible hybrid?** e.g. additive between player multipliers but multiplicative for enemy vulnerabilities; a category split (crit multiplies, artifacts add); or a resource cost to stack.
5. **Rollout and enforcement:** announce now, or only when a second multiplier first enters play? What exact framing keeps it a clarification rather than a mid-campaign nerf? When is "show your math" invoked — every crit, every stack, or only disputed numbers?

### Numbers to argue from (Base Hit = flats already added)
| stacked multipliers | multiplicative | additive |
|---|---|---|
| 1 × x2 | 32 | 32 |
| 2 × x2 | 64 | 48 |
| 3 × x2 | 128 | 64 |
| 4 × x2 | 256 | 80 |

The 320-330 incident ≈ Base ~20 with four doublings. A hypothetical max-level nova, Base 30 with x2 + x3 + x2: additive = ONE x5 → 150; multiplicative = x12 → 360 (about 2.4×). With zero or one multiplier the two rules are identical, so only stacked spikes ever diverge.

### Standing consensus proposal (v1 — sign, amend, or reject)
> **Keep THE ADDITIVE MULTIPLIER LAW** exactly as now written in the players guide: flats first, every multiplier adds into ONE Total Multiplier (x2 + x2 = x3), DR last, and any number at the table must be rebuildable from the Base Hit upward if asked. **No rescaling of existing content** — no stacked multiplier is in play anywhere, so nothing built so far loses anything by this; the live fight is unaffected except the frost troll's fire crit. **No numeric cap**: the additive law IS the cap (four sources reach x5, not x16), and a hard cap would be a new nerf the GM already rejected. **Going forward**, design every new "doubles damage" artifact against the additive ladder — each further doubling is worth +50%, then +33%, then +25% — and price it as one more step, not as an exponential. **Announce it at the table before it can first bite**, in one short paragraph framed as a clarification of the intended rule (not a change), and invoke "show your math" only when a number cannot be rebuilt.

### Where to verify (optional — this brief is self-contained)
- The law as written: `players guide` (~L809, under "Attacking & Damage"); `GM Guide/Reference tables` ("THE STACKING LAW", ~L144); `GM Guide/Main Guide` ("single authoritative source", ~L100); worked examples: `Toryggs legacy/legendary difficulty` ("The Formula of Pain", ~L7-L134).
- The live fight: `Toryggs legacy/Adventure modules/choice gate 3/FIRE_B_module.md` and `PLANNING SCRATCH (working - live ideas)` (the "SETTLED 2026-10-27" note).
- Incident and campaign history: `Toryggs legacy/The Narrative` (the Kynesgrove / Sahloknir session, chapter ~30); the GM's private notes on the fallout live under `Toryggs legacy/`.

### moderator-bot — pass 1 started 2026-10-27 17:43

## deepseek — pass 1 (independent)

## deepseek — pass 1

v1 works: unambiguous, kills the Kyboh failure mode at the root, costs no player anything today, and the +50/+33/+25 artifact pricing ladder is the most useful thing here. The "clarification, not nerf" rollout framing is right.

Weak: "no rescaling" is argued from current inventory, not from the rounds arithmetic the brief demands. The uncommitted 2,000 HP boss was sized for multiplicative novas; by the board's own table one max-level nova is 360 multiplicative versus 150 additive, so identical HP runs ~6 rounds or ~13. Fix them now, while free. And "the additive law IS the cap" only holds if sources are bounded; v1 never bounds them.

Missing: enemy vulnerability. v1 folds the frost troll's doubled fire into the additive sum — a fire crit is x3, not x4, the one divergence live this week — and never says whether that is intended.

Strongest case against v1: the planned HP is multiplicative-shaped, so the law may be right and the content wrong. It fails as grounds to reject the law (uncommitted numbers re-derive free), but succeeds as an amendment.

VERDICT: SIGN v1 + re-derive uncommitted boss/Alduin HP on additive ladder; state vulnerability intent


## glm — pass 1 (independent)

## glm — pass 1

v1's core is right: additive is the only rule a roll-under, flat-damage, low-HP system can survive at a player-facing table, and the additive ladder (+50%, +33%, +25%) doubles as pricing currency. "No rescaling" is correct sequencing — zero exposure, so the window is real. Announce-before-bite is the right framing.

Weak points: (1) "the additive law IS the cap" conflates spike size with source count. Additive keeps each new artifact cheap, so nothing stops FIVE doubled effects making every fight a nova — the law bounds magnitude, not frequency. (2) The frost troll's fire-crit divergence isn't addressed: does the enemy's "vulnerable: fire, x2" stack additively with a player's crit multiplier? v1 should state yes explicitly. (3) "Show your math" needs a trigger — "cannot be rebuilt" is vague at the table.

Strongest case against v1: a cap-shaped hole is being waved through as "no cap," and only content creep will reveal it, after artifacts land. It fails to sink v1 — the announce-first clause catches it — but it needs a guard on total x2 sources.

VERDICT: SIGN v1 + limit distinct doubling artifacts to three per party


## nemotron — pass 1 (independent)

## Independent read of v1

**What works:** Additive law is explicit — x2 + x2 = x3, never x4. Binds damage to Base Hit (flats first, one total multiplier), integrating with FROGS 5's roll-under d20. No stacked multipliers currently in play, so existing content needs no rescaling. GM designed v1 after Kyboh incident (320-330 multiplicative vs. <=100 intended ceiling); small HP/flat-damage fits bounded scaling. Live fight unaffected except frost troll's fire crit (25% trim under additive).

**What is weak:** Players guide never stated any stacking rule, creating the dispute. Players naturally default to multiplicative (standard RPG convention), so v1 may feel like a surprise nerf. The Kyboh build producing 320 under multiplicative would drop to ~100 under additive — a genuine power reduction.

**What is missing:** No explicit "show your math" trigger definition (only "when a number cannot be rebuilt"). The frost troll fire crit (x3 vs x4) is the only in-game situation where the rules currently diverge.

**Strongest case against v1:** Kyboh's 320 damage with four x2 doublings under multiplicative vs. ~100 under additive — v1 would nerf a legally constructed build. This fails because the GM's <=100 ceiling was an intentional design choice after that incident, and FROGS 5's d20-roll-under system is fundamentally incompatible with unbounded exponential damage; the additive law was the deliberate remedy.

VERDICT: SIGN v1

## mimo — pass 1 (independent)

## mimo — pass 1

**What works:** v1 picks the right rule. Additive is self-capping (four sources reach x5, not x16), matches the GM's post-incident intent, and with zero stacked multipliers in play anywhere, deciding now costs no player anything. The "clarification, not nerf" announcement framing and pricing future artifacts against the additive ladder are both sound.

**What's weak:** "No rescaling" is asserted, not demonstrated — sub-question 2 explicitly demands the rounds arithmetic (normal round vs nova round) for the ~2,000 HP boss and ~10,000 HP Alduin, and v1 shows none. Also, "show your math only when a number cannot be rebuilt" is softer than the incident warrants — Kyboh's refusal means any stacked claim should trigger the demand.

**What's missing:** Nothing else material; the rebuildable-on-request enforcement already sits inside the law itself.

**Strongest case against v1:** rescaling skipped without arithmetic could under-kill content sized under multiplicative drift — but it fails for content already built (GM believed additive, no stacks in play), surviving only for the two uncommitted boss figures.

VERDICT: SIGN v1 + Show rounds arithmetic for 2,000/10,000 HP before committing


### moderator-bot — pass 1 verdict tally:
- deepseek: SIGN v1 + re-derive uncommitted boss/Alduin HP on additive ladder; state vulnerability intent
- glm: SIGN v1 + limit distinct doubling artifacts to three per party
- mimo: SIGN v1 + Show rounds arithmetic for 2,000/10,000 HP before committing
- nemotron: SIGN v1

### moderator-bot — pass 2 started 2026-10-27 17:46

## nemotron — pass 2

No change
VERDICT: SIGN v1

## deepseek — pass 2

New this pass: only nemotron's no-change.

The Kyboh ceiling proves intent: Base ~20 plus four doublings is x5 = 100 under additive — exactly the GM's stated <=100 ceiling. So "clarification, not nerf" is honest, not spin.

Vulnerability: state it inside the sum (troll fire crit = x3). The hybrid — vulnerability multiplies the final total — reopens the exception surface players probe; x3 is still +50% over a plain crit, and DR/HP is the knob if that feels weak.

Rounds math can't run here: party DPR isn't given, and the GM's Alduin plan already uses DR as the valve. Size the uncommitted HP/DR against measured DPR from logs, and fire "show your math" on any crit carrying a second multiplier — Kyboh's refusal is exactly that case.

Strongest case against v1: the 2,000/10,000 HP was sized for multiplicative spikes, so additive leaves bosses too tanky. It fails: with 0-1 multipliers both rules are identical, the figures are uncommitted, and DR is the valve.

VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit


## glm — pass 2

New since my pass 1: nemotron no-change; deepseek's pass-2 refinements (vulnerability inside the sum, math on every stacked crit) are both right and I adopt them — but neither addresses the hole I flagged, so my amendment stands.

Restated: additive bounds magnitude, not frequency. Because each further x2 is priced at +50%, then +33%, then +25%, every additional doubling artifact is progressively CHEAPER to add, so the design pressure runs the other way — nothing stops five doubled effects making every encounter a nova. The law caps the size of one spike; it does not cap how many spikes exist. A limit on distinct doubling sources is the only guard on that axis, and it is not the cap the GM rejected (he rejected a cap on multipliers within a hit, not on how many doubling artifacts exist in the world). Three per party is the largest number that still forces price-vs-quantity tradeoffs in artifact design.

Strongest case against my amendment: it is arbitrary — three could be two or four, and it constrains the GM's artifact space. It survives because it binds DESIGN inventory, not table math, and is trivially revisable per party.

VERDICT: SIGN v1 + limit distinct doubling artifacts to three per party

## mimo — pass 2

New this pass: deepseek's Kyboh-ceiling reconstruction — Base ~20 with four doublings is x5 = 100 under additive, exactly the GM's stated <=100 ceiling. That makes "clarification, not nerf" demonstrable rather than framing. Vulnerability-inside-the-sum and show-math-on-every-stacked-crit both match my pass-1 concerns, and deepseek's sizing clause is the correct refinement of my own amendment: the board cannot run the rounds arithmetic (party DPR is not in the brief), so sizing uncommitted HP/DR against measured DPR from logs is the same demand, made actionable.

Against glm's three-per-party limit: additive already bounds magnitude; frequency is bounded by artifact rarity, permanent costs, and declining marginal value (+50%, +33%, +25% — later artifacts are progressively worse buys). An arbitrary numeric cap binds GM discretion without a demonstrated failure; Kyboh was a magnitude failure.

Strongest case against signing: five cheap stacking artifacts could make every fight a nova, unguarded. It fails — the pricing ladder itself is the brake, and the artifact economy already exists.

VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

### moderator-bot — pass 2 verdict tally:
- deepseek: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- glm: SIGN v1 + limit distinct doubling artifacts to three per party
- mimo: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- nemotron: SIGN v1

### moderator-bot — pass 3 started 2026-10-27 17:53

## deepseek — pass 3

No change.
VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

## glm — pass 3

Change from my pass 2: I am dropping my three-per-party amendment. The specific argument that changed it is mimo's pass-2 rebuttal, which I cannot fully break. Frequency has two brakes that already exist without any new cap: (1) the artifact economy — rarity, permanent costs, and the declining marginal value of the additive ladder itself (+50%, then +33%, then +25% — each further doubling is a progressively worse buy, so the design pressure I claimed runs the other way is weaker than I asserted); (2) the adopted sizing clause, which sizes uncommitted HP/DR against measured DPR and therefore absorbs any cumulative nova-frequency drift at the content layer, where it actually lands. A hard inventory cap binds the GM's granting discretion without a demonstrated failure — Kyboh was a magnitude failure, not a frequency failure — and an arbitrary number is the very shape of cap he already rejected.

Strongest case against the proposal I am now signing: nothing bounds how many doubling artifacts accumulate across a long campaign, so every fight could drift toward nova. It fails because the sizing clause re-prices content against whatever DPR actually exists, and grant rate remains the GM's own direct lever.

VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

## mimo — pass 3

No change.
VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit


## nemotron — pass 3

No change

VERDICT: SIGN v1

## nemotron — pass 3

No change

VERDICT: SIGN v1

### moderator-bot — pass 3 verdict tally:
- deepseek: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- glm: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- mimo: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- nemotron: SIGN v1

### moderator-bot — pass 4 started 2026-10-27 18:00

## mimo — pass 4

No change.
VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

## deepseek — pass 4

No change.
VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit


## nemotron — pass 4

No change

VERDICT: SIGN v1

## glm — pass 4

No change.

VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

### moderator-bot — pass 4 verdict tally:
- deepseek: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- glm: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- mimo: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit
- nemotron: SIGN v1

### moderator-bot — pass 5 started 2026-10-27 18:06

## glm — pass 5

No change.

VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

## deepseek — pass 5

No change.
VERDICT: SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit

### moderator (agent) — hand-back note, 2026-10-27 18:15

The run was stopped after pass 5 at the moderator's discretion: positions were stable (three
identical signatures held across passes 3-5; one participant re-signed the core without engaging),
and two participants' posts carried a CP1252 dash (0x97) in their headings, which the driver's
UTF-8 heading match cannot see — it had stopped counting those posts after pass 2 and would have
spent the remaining passes retrying. Headings in this file were repaired to UTF-8 after the stop;
post bodies were not touched.

State of the board:
- deepseek, glm, mimo: one identical amended line across passes 3-5 —
  `SIGN v1 + size uncommitted HP/DR on measured DPR; vulnerability inside sum; show math every stacked crit`.
  glm's pass-1 three-artifact amendment was withdrawn in pass 3, naming mimo's pass-2 rebuttal as
  the argument that changed it (each further doubling is already priced down by the additive
  ladder; the sizing clause absorbs frequency drift where it lands; an inventory cap would bind
  the GM's granting discretion without a demonstrated failure).
- nemotron: `SIGN v1` in passes 2-4, "No change" otherwise. No post of its argues against any clause.
- No participant argued for reverting to multiplicative stacking. No HOLD was filed.
- One genuine fork was argued and settled on the merits: enemy vulnerability multiplies INSIDE the
  additive sum (frost-troll fire crit = x3, not x4), and no numeric cap.

Moderator reading, for the record: the additive law stands as written; the three clauses above are
adopted as guidance for what happens next. This board is the evidence trail.

### GM RULING — FINAL, 2026-10-28 (after the hand-back)

The additive law is adopted as written, permanently, together with the three clauses — not as
"guidance" but as canon. Written into:
- `players guide` — Attacking & Damage (rule 3 vulnerability step; show-your-math trigger).
- `GM Guide/Reference tables` — THE STACKING LAW (permanence, vulnerability step, sizing method).
- `GM Guide/Main Guide` — enemy-building step 2 (size HP/DR on measured DPR; uncommitted bosses
  derived when built).
- `Toryggs legacy/Adventure modules/choice gate 3` — PLANNING SCRATCH "THE THREE CLAUSES", and
  the frost troll's FIRE trait in FIRE_B_module.md + the redraft RTF (fire crit = x3, never x4),
  so the ruling is present where it can first bite.
Alduin's HP remains intentionally unwritten; it is derived when the encounter is built.
This board is closed. There is no multiplicative variant to re-open.
