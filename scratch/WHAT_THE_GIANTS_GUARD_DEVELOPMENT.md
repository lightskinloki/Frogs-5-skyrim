# What the Giants Guard — development workspace

## 2026-10-14 — continuation rebuild / active working design

STATUS: The readiness claims preserved below failed the live table test. They
are historical records, not approval of the existing console. This section is
the current rebuild plan. No new scene prose or revised NPC fates are approved
by its presence here. Keep the existing playable files intact until replacements
have been reviewed.

### Source constraints

- SESSION SHEET FORMAT section 5: "THE CLUE -- load-bearing" and "Give it its
  OWN short beat, at its point of use". Optional questions add depth; they cannot
  contain the only delivery of facts necessary to understand or navigate a scene.
- Same guide section 1: "The whole point is that the GM never HUNTS."
- Same guide section 3: "Inline every stat block, NPC line, clue, handout, rule,
  and consequence the night needs."
- Ismara's Doom Adventure 2 console: separates confirmed pickup, already found
  evidence, new continuation preparation, and archived earlier material.
- Fire B console: character beats stage an observable action, provide speech,
  and explicitly hand the floor to a player. Use that functional structure;
  do not import its campaign facts or copy its prose.

### Played facts that the rebuild must preserve

The session record is the original 500 live entries plus 21 recovered ending
entries. Automatic wording and speaker assignments remain subject to checking.

- Silver Fangs accepted the field-safety and missing-company assignment.
- Sela and one boy were sent toward the downstream hut; arrival was not shown.
- One PC took all six mercenary purses. The party acquired other camp supplies.
- A concealed giant-sized pit, enchanted shock ammunition, and rope were prepared.
  Exact placements and remaining ammunition must follow the actual table state.
- Three Gray Anvils were killed at the ring. No names were established for them
  in the checked spoken sequence. Do not revive them or assign names silently.
- The ring, square turf openings, folded sod, religious activity, and spiral
  scarification were presented. Grave robbery and the pines were not established
  for the players merely because they occur in the prep.
- An initial pictorial approach ended with a warning strike and withdrawal.
- The party animated corpses, copied the spiral marks onto them, and made them
  demonstrate farming. The giant attacked; a PC successfully moved and hid.
- The party began withdrawing. The GM explicitly ended with combat to resume.

GM's current clarification governs the rewrite: giants have no language or
agriculture. Their established religion is not rewritten by this deception.
A successful roll cannot grant comprehension of the proposed farming system.

### Rebuild the continuation, not the historical session

Make a new continuation entry point the default. Put the played Whiterun opening
and earlier farm material in a clearly labelled archive, outside the live path.
Keep browser combat/notes saves intact; no automatic reset or reconstructed HP.

First screen, visible without opening anything:
1. Exact pickup and established immediate actions.
2. What the players have actually learned, separate from GM truth.
3. GM-only incident summary and NPC whereabouts, once reconciled.
4. Resume button leading directly to the immediate encounter.

Each live scene has: purpose; GM truth; complete opening read-aloud; player
pause; short automatic observable clue beats at their actual points of use;
optional examinations/questions; reactions; local rules; explicit exits.
Essential scene facts and GM orientation stay expanded. Folded panels hold
optional depth or genuinely alternative outcomes, not the next necessary line.

### Proposed dramatic spine — design, not new canon

1. IMMEDIATE CONSEQUENCE. Resume the giant encounter from actual positions.
   Support fighting, using their prepared trap, abandoning the undead display,
   and withdrawing. Write results and retreat limits; never grant escape or a
   successful trap automatically. The failed farming proposition stays failed.

2. THE BURIAL EVIDENCE. At the first safe, observable opportunity, present the
   actual contents of the open graves in a short spoken beat. Do not require
   the players to ask whether the holes are graves. Comparison and examination
   supply deeper evidence. The players interpret it themselves.

3. AN ONWARD ROUTE. Preserve the existing physical route toward the pines and
   its smoke when visible. Make this a delivered location fact, not a reward
   for guessing the right question. After a farm retreat, prepare an alternative
   encounter with existing evidence at a credible location; do not teleport
   clues, NPCs, or sacks. Choose and source that route before drafting it.

4. THE HUMAN CAMP. Fully stage the sorting of grave goods and the surviving
   missing people, if that fate allocation is approved. Observable handling of
   the goods establishes the situation before optional interrogation. Support
   observation, talking, infiltration, fighting, bargaining, and leaving.
   Keep the encounter's existing roster unless a changed fate requires an
   explicit adjustment. No compulsory second fight to obtain an ending.

5. THE LANDING. The players decide what to do with the goods and survivors.
   Support restitution with the giant alive; giant killed; bargain or goods
   retained; incomplete investigation; and withdrawal. Show the resulting field
   access, then the report and actual payment. The resolution concerns a working
   farm and the company's actual deeds, not a speech interpreting the lesson.

### Reconciliation decisions to settle before prose

- Six Anvils total; three dead on-screen; three still unaccounted for. Proposed
  least-disruptive continuation: preserve three captives at Hrodulf's camp and
  retire the unplayed three-survivors-at-the-hut assumption. This needs explicit
  approval, names mapped once, and a coherent account of the dead trio reaching
  the ring. Do not assert that account as recovered gameplay.
- Sela's spoken ambush account replaces the old clean tent-raid testimony where
  they conflict. Any additional human raid must fit it, not overwrite it.
- Detect Life was described as at least two giants. The old one-present rule is
  not permission to tell the players they detected only one. Reconcile location,
  timing, and participation before writing the encounter geography.
- Religious activity at the ring was presented as relevant to ongoing field
  exclusion. Connect the underlying incident to that presentation without
  silently replacing it with the old script. No automatic end to the activity
  until its actual resolution is designed.
- Four PCs were present in the recording; the sheet was built for five. Confirm
  next-session roster before any new balance proposal; retain played resources.

### Acceptance test — human information flow, not markup alone

Read only the mandatory blue blocks, in order, through each route. Can someone
identify the immediate problem, visible evidence, available onward locations,
and what changed? They need not solve the mystery, but must possess its facts.

Then run the GM-only test: without opening references, can the GM locate each
NPC, explain their knowledge, respond to an unanticipated reasonable action,
resolve the local mechanics, and reach an actually written next beat?

Test fight, retreat, no questions, failed examination, failed negotiation,
giant death, hostage death, bargain, partial success, and refusal. Record what
fails. Link checks and browser tests verify presentation, not story readiness.

Only reviewed scene prose enters the replacement console. The original RTF,
past notes, and recording remain untouched.

## Completed table edition — 2026-10-10

The GM subsequently authorized finishing the entire build without more approval
stops. The playable source is now `WHAT_THE_GIANTS_GUARD_MODULE.txt`; the complete
offline console is `WHAT_THE_GIANTS_GUARD_RUNSHEET.html`. The original RTF and the
historical planning below remain unchanged. Unresolved/proposed labels below
describe those earlier drafting stages, not the current runsheet's readiness.
The table edition's appendix identifies each new incident detail and local ruling.
Rebuild with `build_whiterun_runsheet.py`; run `test_giants_console.cjs` for browser
verification. See `WHAT_THE_GIANTS_GUARD_READINESS.md` for the final route audit.

Working design only. Not a record of gameplay or a replacement for the original
RTF. New proposals below are marked explicitly; prose is to be approved beat by
beat before entering the playable sheet.

## Constraints confirmed by the GM

- B-team anthology; light-hearted shenanigans against the main campaign's stakes.
- Build new characters at 8 AP, Adept tier.
- Start each episode broke. Cooperation may leave a modest equipment cushion.
- No accumulated-wealth campaign or persistent financial-state subsystem.
- 1,200 gold per player is intended session acquisition, not steward pay alone.
- Preserve the original modules.
- Keep the optional giant boss and the easier graverobber encounter asymmetric.
- Build the evidence, rescue, quest logic, and supported endings completely.

## Source foundation — checked end to end

`oneshots/what the giants guard.rtf` and its generator `_build_giants_rtf.py`
have been read in full. The generator reproduces the same incident; it supplies
no additional account of the second giant or missing mercenaries.

- Line 22: "Two giants moved on it four nights ago. Trampled half the north
  field. I sent six sellswords out Tuesday. I have had no word since."
- Line 24: "I want the field safe and the giants gone from it. How you manage
  that is your business."
- Line 28: giants "have kept to the old mound on the ridge above the farm"
  and "don't normally come down."
- Line 29: "Proventus does not know" the burial ground was disturbed.
- Lines 54–55: one giant at the ring; "It stays at the ring."
- Line 61: killing the ring's giant satisfies the field contract; Hrodulf remains
  unresolved unless pursued separately.
- Lines 67–69: three living captives; freeing them supplies two combat allies.
- Line 79: below roughly one-third HP, Hrodulf offers to split the goods.
- Line 89: Proventus pays for a safe field, whichever method accomplished it.
- Line 102: siding with Hrodulf is permitted; pay still requires a safe field.

## First design beat — make the assignment coherent

APPROVED BY THE GM in the conversation following this draft.

The assignment has one primary deliverable: restore safe access to the north
field so Sela can harvest. Determine what happened to the Gray Anvils and bring
back an account as part of the same visit. Their rescue is an available objective,
not a hidden prerequisite for a contract the source allows the party to complete
by fighting only the giant.

The briefing must distinguish Proventus's information from the current scene.
His report concerns two giants four nights ago. The playable ridge currently
contains one. Do not convert those two statements into two simultaneous boss
encounters or invent another giant pursuing the party. An exact second-giant
location is not established by either checked source; leave that distinction
visible while completing the incident design.

The burial ridge remains outside the cultivated field. A giant staying there is
compatible with safe harvest: the contract requests departure from the field,
not extinction of giants throughout the hold.

### Completion criteria to carry into every ending

1. Giant killed: the known immediate threat is removed. Source permits payment
   without also dealing with Hrodulf. Sela's field access must be shown at return.
2. Goods restored, giant alive: write the observable response that ends its
   incursions, followed by Sela's response. The party must choose restoration.
3. Rescue without restoring goods: rescue resolves the missing-men objective;
   it does not automatically establish a safe field. Adjudicate field safety
   separately instead of awarding all outcomes together.
4. Hrodulf bargain or stolen goods kept: support the choice. Require an actual
   way of securing field access; accepting a split is not itself that action.
5. Withdrawal or failed attempt: returning with evidence is possible. Report
   partial results; do not read a victory ending or pay completion automatically.
6. Giant killed and Hrodulf confronted: both encounters retain their existing
   difficulty. Carry combat expenditure forward; no compensating stat inflation.

### Reward accounting constraint

The steward's existing offer is 200 advance plus 200 completion. Its unit
(per adventurer or whole company) must be stated in the approved briefing.
Treat 1,200 per adventurer as a session budget to allocate across actual sources,
not a guaranteed end balance for every branch. Restored grave-goods cannot also
be counted as sold treasure. Captives' possessions cannot become a rescue reward
merely because their packs were searchable. No automatic offscreen sale of relics.

### What this first beat intentionally does not decide

Names, injuries, movements, pack inventory, exact reward shares, inscriptions,
camp dimensions, and rescue checks are new design work. Do not launder any of
them into the incident as retrieved facts. Set them in the next approved beat,
then use that incident consistently across evidence and testimony.

## Remaining build sequence

1. Assignment/completion criteria approved.
2. Establish the complete incident: six mercenaries, grave disturbance,
   tracks, captive condition, and the reason for incursions through the field.
3. Build the steward's playable offer and responses using that incident.
4. Build Hearthfeld testimony, searchable packs, and independent clue routes.
5. Build the ridge evidence and observable giant responses; preserve player
   deduction and the optional boss.
6. Build the pines layout, captive contact, stealth rescue, detection results,
   and armed-allies transition with mechanics inlined.
7. Complete both encounter cards and Hrodulf's actual bargain scene.
8. Write each supported return/aftermath scene, rewards, and partial outcomes.
9. Inline Hirt's sourced companion rules wherever his presence needs support.
10. Audit the playable HTML for branch labels, read-aloud separation,
    source-reference clutter, navigation, and practical live use.

## Readiness test

Run a truthful prologue and a detained prologue into the same broke-start job.
Then walk through giant avoided, giant fought only, both encounters fought,
captives rescued covertly, bargain accepted, relics kept, and withdrawal.
For each route, verify: next scene, evidence delivered, NPC response, field
safety, surviving captives, actual reward source, and a written ending.
Any missing answer is unfinished prep, not an invitation to invent at the table.

## Incident and evidence — concrete new design for review

NEW DESIGN, NOT RETRIEVED CANON. This is one connected incident beat. It has not
been inserted into the playable HTML or the original RTF.

### Incident sequence

1. Hrodulf's five-person crew opens the three graves. Two are emptied; the third
   has been opened but still contains its goods. The surviving ridge guardian
   interrupts work there. In the playable description, call that grave
   unrobbed, rather than undisturbed.
2. The robbers flee downhill across Sela's barley with their sacks. The reported
   giant incursion follows that flight. Sela can describe the flight she saw;
   she cannot identify what the sacks contained. Proventus has her earlier
   account, not direct knowledge of the grave robbery.
3. The Gray Anvils establish their camp beside the farm. Hrodulf's crew raids it
   while the company is settling for the night. Three Anvils escape into the
   dark without recovering their packs. Three surrender and are taken uphill,
   then down the far side of the ridge to the riverside camp.
4. One captive twists his ankle during the removal. His companions support him
   and drag him over the steep section; this supplies the existing drag trail.
   At the pines he sorts goods seated, while the other two carry and sort.
5. The escaped three are sheltering at an abandoned shepherd's hut farther down
   the river. They have not reached Whiterun. Their missing equipment and fear
   of Hrodulf's crew explain their absence without introducing three deaths.
   This is testimony available from the captives, not a required extra location
   or another encounter. They can be recovered in the aftermath if requested.

Second-giant boundary: the source's two-giant report is four nights old, while
the present ridge encounter supplies one guardian. Neither the checked module
nor its generator specifies the other's exact position. This proposed incident
does not assign it a death, add a second boss, or put it in the pines. Resolve
that remaining detail before this incident is treated as final.

### Captive identities and roles

New names for this episode only:

- Torsten: company spokesman; can give the raid sequence and identify his pack.
  Available combat ally once freed and rearmed.
- Runa: saw the robbers unloading the stolen goods at the pines; can identify
  the shepherd's hut used as the company's fallback. Available combat ally.
- Eydis: injured ankle; can move with support, sort seated, and describe what
  the captives were made to do. Rescue her as a person, not a third combat unit.

These roles preserve exactly three captives and two fighting allies. No captive
automatically joins combat without release, equipment, and a player invitation.
Their existing allied stat block remains unchanged.

### Evidence at Hearthfeld

Give each physical fact when the players inspect its location. Do not announce
the explanation in the discovery text.

- Field: deep giant footprints cross the crushed barley; narrower boot tracks
  follow the same downhill line from the ridge. Dropped barley stalks are caught
  under the cord of a torn sack at the field edge. That sack holds soil and one
  bronze fragment. It is evidence, not a complete treasure cache.
- Camp: six bedrolls and six packs; three tent flaps cut beside their fastenings.
  One cooking pot lies on its side with dried porridge across its rim.
- Departure: three sets of boot prints head toward the ridge, alongside a
  dragging heel and a longer scrape. Three further sets leave toward the river
  through the grass beyond the tents. Give the visibly disturbed ground even
  on an unsuccessful examination; finer matching can supply additional detail.
- Sela knows the company arrived, camped, and disappeared. She heard shouting
  that night but stayed inside with her sons. She does not know the captives'
  destination or whether the escaped men survived.

### Exact pack contents — all six together

This inventory is a proposed searchable property list, not a rescue reward:

- Six bedrolls, six waterskins, six eating bowls and spoons.
- Twelve one-person portions of travel food.
- Two coils of ordinary hemp rope, 30 feet each.
- One tinderbox, one whetstone, one sewing kit.
- Three spare wool cloaks, each bearing a stitched gray-anvil badge.
- Six small purses of 20 gold each: 120 gold total.
- Company supplies tally naming six members and listing the six purses as
  personal money. The tally's exact in-world text is a later handout beat.

Weapons and worn armor went with the men; there is no free arsenal in the packs.
Taking supplies is possible. Rescued owners can recognize their possessions;
do not silently count their property toward the intended session reward.

### Evidence at the ridge

- All three graves have spade-cut turf. Two have large arm-ring impressions in
  the soil and empty recesses beside the bones. The third retains its flute,
  amber, and bronze ornaments. Make opened versus robbed physically legible.
- The snapped spade's handle has a leather thong stamped with a simple tooth
  mark. Matching equipment is present at Hrodulf's camp. This identifies the
  digging crew only after players inspect both places.
- The existing gray cloth strip carries part of an anvil badge. It came from a
  captive's cloak as he was moved across the ridge. Its presence does not prove
  that the Gray Anvils dug the graves.
- Boot and dragging marks continue across the ridge to the pines. The giant's
  large prints circle the graves and terminate at the ring's standing stones.
- One stolen bronze arm-ring in the pines has the matching broken edge of the
  fragment found in the field. This connects the haul to the flight across the
  crop without an NPC delivering the conclusion.

### Clue resilience and knowledge limits

The pines remain reachable through tracks, visible cookfire smoke from the far
side of the ridge, or captive testimony if contacted. A failed examination never
erases the existing physical route or forces a fight with the giant.

Sela supplies witnessed movement; the ridge supplies digging evidence; the
captives supply the raid and forced labor; the matching objects supply identity.
No single witness knows the whole incident. No discovery text tells a player
what to conclude.

### Field-safety consequences

Returning the goods supports the existing peaceful ending. The guardian's
acceptance and Sela's resumed field access must be separate observable beats.

Killing the guardian supports the existing combat-only completion route.

Rescuing captives, stealing the haul, or bargaining with Hrodulf does not alone
settle field safety. The bargain must be written with that remaining work
explicit, instead of granting a safe field through narration.

### Review boundary

The new incident, identities, ankle injury, escaped survivors, inventory, and
matching objects above are proposals to inspect together. Approve or correct
this incident before writing testimony, handouts, or discovery prose from it.
The exact second-giant detail remains explicitly unresolved, not silently filled.
