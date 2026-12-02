# Player / GM app repair -- active work

## User-authorized scope

Direct user clarification:
"networking plus other app bugs plus the on device ai routed through the
network to the gms computer, and then the holes that were exposed by what
i asked here"

This is NOT complete. No networking or local-inference implementation has
been shipped in this repair batch. Do not describe a compiler pass or
player UI regression as a multi-device test.

## Actual project and authoritative architecture

App: C:/Users/fbrown/Projects/skyrim-codex.
Its README is fully read; package.json, current types, affected player
dashboard/action utilities/portal, equipment form, local character storage,
Index and Vite setup were inspected. Existing unrelated dirty work includes
GM Forge, Live Play, runsheet rendering and campaign types. Preserve it.

Upstream: Frogs-5-skyrim/web/app-integration-plan.txt, read in full.
"The GM runs this locally and acts as the host server for the table."
"Players connect to the GM's local host via a standard web browser"
"Networking: A Node.js web server or WebSockets running inside the GM's
Electron app. Browser-based players connect directly to the GM's IP."
"Networking Scope Rule: v1 is IN-PERSON-FIRST (LAN / phone hotspot"
"AI Integration: node-llama-cpp to run .gguf models directly from the
local file system."

docs/GM-CAMPAIGN-SUITE.md is read in full. Its hierarchy explicitly makes
the product vision upstream. Therefore README's older PeerJS Phase8 and
browser-only inference descriptions do not override the LAN local-host/
GM-local GGUF design. Latest direct user instructions govern over both.

No new model dependency installed, model downloaded, cloud service used,
public network listener launched, deployment, commit or push performed.
Ollama not found on PATH. Current app dependencies do not include Electron,
node-llama-cpp or PeerJS. No inference runtime/config found in src/docs.
That is a checked implementation absence, not proof no GGUF exists anywhere
on the user's computer.

## Transcript handling

Full supplied text read sequentially to EOF; retained unchanged under
oneshots/recordings/2026-10-26-oneshot/raw_live_transcript.txt.
SHA256 matches the attachment. No reconstructed history written to canon.

## Completed patches in skyrim-codex

src/components/character/CharacterDashboard.tsx
- Equipment autocomplete retains the enchantment draft instead of dropping
  its fields and creating undefined inputs.
- Add Equipment uses Bonus/Free action choices consistently with the
  Enchantment schema and existing Edit Equipment UI.
- These changes remove all five baseline TypeScript errors.

src/utils/actionUtils.ts
- Fleet Footed2FP and explicit off-turn / no Major/Minor consumption.
- Histskin action text shows1HP or2HP with two Expert-or-higher skills;
  retains Major/per-adventure and start-of-own-turn duration.
- Two-Handed Expert Power Attack calculates3damage per3FP and displays
  the stagger/prone protection.
- Optional positive integral powerAttackStacks; cost3 per stack.
- No melee Power Attack card for identifiable ranged weapons.
  Weapon classification remains name-based, not a complete metadata fix.

src/data/skills.ts
- Savage Strike text corrected to +3 instead of +2, per players guide258.

src/components/combat/player/PlayerCombatPortal.tsx
- Visible Power Attack stacking input; computed cost/damage passed through
  the existing single resource update.
- Full action descriptions visible instead of line-clamp truncation.

scripts/test-equipment-form.cjs
- Isolated sample character, no real player storage.
- Checks enchantment preservation and Bonus/Free persistence.
- Checks Fleet cost, Histskin thresholds, Expert two-handed math and
  protection text, ranged exclusion, Savage Strike text.
- Checks actual UI stack selector and resulting6FP deduction.

## Verified

tsc --noEmit -p tsconfig.app.json: PASS after fixes.
Browser regression: PASS, zero runtime exceptions.
Browser test uses installed Edge, bundled Playwright, fresh isolated profile.
Loopback Vite dev server was started on127.0.0.1:8093 for verification only.
Stop the helper when finishing this batch; do not touch real app sessions.

Not verified: production bundle after these fixes, phones on LAN,
reconnect/late join, simultaneous updates, hostile clients, actual GGUF
inference, throughput, AI secrecy boundaries, status ticking automation,
or all player/GM rules parity.

## Remaining work -- dependencies and acceptance criteria

1. Finish player/GM rules-and-action audit against exact sources:
   Dragonskin, Histskin, Fleet Footed, Ancestor's Wrath, basic/one-handed/
   two-handed stacked Power Attack, action slots, costs, limits, expiry,
   resistance vs attack, Hidden/invisible vs AoE.
   Current examples needing investigation: GM staggered consumes Minor in
   types/combat.ts and combatManager; portal potion Minor vs guide Major;
   blanket boss immunity; bonus/limited-slot reuse; temporary DR persistence;
   typed CombatActions vs legacy fields; low-first initiative; HP0 treated
   as death. These are candidates, NOT all confirmed bug diagnoses.
   Read affected whole modules and governing rule sections before editing.

2. LAN host/client implementation, following upstream local-host design:
   GM owns authoritative encounter state and resolves actions.
   Players own only their assigned sheet/requests, not arbitrary actors.
   Join/rejoin, explicit ownership, versioned schema, atomic changes,
   duplicate/out-of-order protection, resync after disconnect.
   Preserve local exports and an excellent disconnected/manual mode.
   Public player projection must exclude GM notes, secrets, private enemy
   stats and other players' private sheet content.

3. GM-local AI, reusing that authenticated session transport:
   requests from player devices -> authorized GM-host inference queue ->
   response only to requesting participant.
   Actual local GGUF via node-llama-cpp; explicit model choice/path.
   Do not silently substitute a cloud model, download a multi-GB default,
   send whole GM corpus to clients, or expose arbitrary filesystem/model
   paths as a network command.
   Bounded queue/concurrency, timeouts/cancel, visible failure and complete
   manual fallback. Rules answers need source retrieval/citations and must
   not invent unspecified action cost/burning duration/stacking.
   AI never changes HP, approves an attack, or writes canon on its own.

4. Multi-device acceptance before calling it ready:
   one GM plus five separate player contexts, real simultaneous updates,
   reconnect, restart recovery, stale revision, repeated request, rejected
   cross-character mutation, hidden-info leak checks.
   Test no-model fallback separately from real model execution.
   Any simulated inference adapter must be labelled a transport test,
   never proof that on-device AI works.

## Unresolved source wording, not a new invented mechanic

players guide266 says Two-Handed Expert +3 "instead of +1", while817
defines the current base as3FP for+2, stackable. Current app calculates
explicit Expert+3 and preserves the original source wording in skill data.
Do not rewrite campaign rules or invent extra stacking conventions silently.

Ancestor's Wrath guide65 does not specify an activation action/FP cost or
longer burning duration. App currently places it in Bonus actions. Record
that existing implementation separately from what the source actually says.

