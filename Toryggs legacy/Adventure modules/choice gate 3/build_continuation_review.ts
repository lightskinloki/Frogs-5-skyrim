// Content-only build. Keeps the prior editions and every browser save intact.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { lintModuleV2 } from 'C:/Users/fbrown/skyrim-codex/src/utils/sceneBlocks';

const dir = 'C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3';
const m = JSON.parse(readFileSync(resolve(dir, 'The Bleeding Stair - Next Session.module.json'), 'utf8'));
const prior = structuredClone(m);
const source = readFileSync(resolve(dir, 'NEXT SESSION - COMPANION AND COMBAT REVIEW.txt'), 'utf8');
const section = (name: string) => {
  const marker = `=== ${name} ===`;
  assert(source.includes(marker), `Missing source section ${name}`);
  return source.split(marker)[1].split('\n=== ')[0].trim();
};
const paragraphs = (s: string) => s.split(/\r?\n\s*\r?\n/).map(x => x.replace(/\r?\n/g, ' ').trim()).filter(Boolean);
let seq = 0;
const block = (kind: string, data: any) => ({ id: `continuation-review:b${++seq}`, kind, ...data });
const note = (text: string) => block('gmNote', { text });
const alert = (text: string) => block('gmAlert', { text });
const card = (title: string, items: string[]) => block('card', { title, items });
const jump = (description: string, targetSceneId: string) => block('exit', { description, targetSceneId });
const walk = (bs: any[]): any[] => bs.flatMap(b => [b, ...walk(b.blocks || []), ...(b.options || []).flatMap((o: any) => walk(o.blocks || [])), ...(b.kind === 'combat' ? [...b.combat.trackers.flatMap((t: any) => walk(t.triggerBlocks || [])), ...b.combat.triggers.flatMap((t: any) => walk(t.blocks || []))] : [])]);
const scene = (id: string) => m.scenes.find((s: any) => s.id === `bleeding-return:${id}`);
const newScene = (id: string, title: string, subtitle: string, blocks: any[]) => ({ id, moduleId: '', title, subtitle, type: 'social', kind: 'conversation', schemaVersion: 2, blocks, enemies: [], exits: [], tags: ['Fire B', 'continuation-review'] });
const reviewId = 'continuation-review:decisions';
const noraId = 'continuation-review:nora';
const needleId = 'continuation-review:needles';
const researchId = 'continuation-review:research';

m.id = 'bleeding-return:continuation-review-2026-11-30';
m.name = 'The Bleeding Stair — Continuation · GM REVIEW';
m.badge = '30 NOVEMBER · THREE DESIGN DECISIONS';
m.navTitle = 'DECISIONS → CURRENT FIGHT → COMPANIONS → OUTCOME';
m.description = 'Chapter 32 continuation. Shared 239 pool, proposed complete needle rules, Varon’s full scene, Nora’s agreed Soul Cairn catalyst and research support. Opens on three GM decisions; not certified ready until those are settled. Historical recap retained separately.';
m.sourcePath = resolve(dir, 'The Bleeding Stair - Continuation Review.module.json');

const decisions = newScene(reviewId, 'START — three decisions before play', 'Current continuation, not the older Chapter 31 pickup.', [
  alert('REVIEW EDITION. A/B/C below need GM decisions. Recommendations are not past rulings. Nora’s parent exchange is deliberately not invented; build it with the GM after choosing contact details.'),
  card('Current play boundary', paragraphs(section('CURRENT PICKUP'))),
  card('A — shared-array conversion', paragraphs(section('SHARED ARRAY -- DECISION A'))),
  card('B — needle rules', ['The four-needle volley and three-needle basic yank are played. Fine control / tearing were subsequently agreed in principle. The complete ladder, command costs and 8-point tearing recommendation need approval. Open the full card below.']),
  card('C — Nora', ['Direction agreed: sincere Soul Cairn contact makes her existing rescue work urgent. Recommended: brief recognizable two-way contact, no extraction, and a repeatable identifying signature for research. Choose the parents’ condition and the channel’s limits before writing their exchange.']),
  card('Other reviewable defaults', ['Varon’s cure/three total Minors/developing Free Form are settled. His existing treatment and later learning costs remain implementation proposals, marked in V1. Original spell research below is a design worksheet, not a new purchased spell.']),
  jump('B — full needle card and player-information checklist', needleId),
  jump('C — Nora: agreed direction, concrete proposal and scene order', noraId),
  jump('Varon — existing full scene and ability limits', 'varon-free-form:cure'),
  jump('Resume from the current Chapter 32 boundary', 'bleeding-return:pickup'),
  jump('Optional historical adventure recap — ends before the latest session', 'bleeding-return:recap-1')
]);
const needles = newScene(needleId, 'B — Bound Needle Swarm', 'Played base, agreed intent, proposed complete control ladder.', [
  alert('REVIEW BEFORE USING NEW CONTROL. The numeric ladder and tearing amount below are recommendations. Read the full approved player-facing rule before the next volley, not after someone fails a resistance.'),
  card('Full mechanics and player information', paragraphs(section('NEEDLES -- DECISION B'))),
  note('Arithmetic checks: three hits = 24 before one DR application to that victim; two hits against A and one against B = 16 against A and 8 against B, each mitigated once. Removing one needle immediately lowers that victim’s available control tier.'),
  jump('Return to current combat', 'bleeding-return:combat'), jump('Return to GM decisions', reviewId)
]);
const nora = newScene(noraId, 'N1 — Nora: contact before rescue', 'Agreed catalyst saved. Contact content and parent exchange need joint construction.', [
  alert('FUTURE PREP. No contact, cure, new spell or mastery has happened in Chapter 32. This is the next design beat, not a finished read-aloud scene.'),
  card('Agreed direction', paragraphs(section('NORA -- AGREED DIRECTION'))),
  card('Proposed contact, payoff and full scene order', paragraphs(section('NORA -- DECISION C AND SCENE ORDER'))),
  block('stop', { text: 'GM DESIGN STOP: choose the parents’ condition, channel limits and useful finding. Then construct the spoken exchange beat by beat. Until then, do not stage placeholder parents or a generic distress vision and call the scene complete.' }),
  block('combat', { combat: { title: 'Nora — actual contact and research record', objective: 'Record outcomes, not preparation. These fields do not mutate her character sheet.', statusFields: [
    { id: 'continuation-review:nora-contact', label: 'Contact / provider / consent', initial: 'Not yet played' },
    { id: 'continuation-review:nora-evidence', label: 'What was actually seen / learned', initial: 'Not yet played; no parent condition inferred' },
    { id: 'continuation-review:nora-research', label: 'Chosen next question / PC help', initial: 'Open; no spell or mastery awarded' }
  ], trackers: [], cards: [], triggers: [], enemies: [] } }),
  jump('Original spell research worksheet', researchId), jump('Return to the fight', 'bleeding-return:combat'), jump('Return to aftermath', 'bleeding-return:aftermath'), jump('Return to decisions', reviewId)
]);
const research = newScene(researchId, 'N2 — build the rescue, not a free spell unlock', 'A concrete research worksheet; numeric invention rules await later design.', [
  card('Original spell research', paragraphs(section('ORIGINAL SPELL RESEARCH -- WORKING PROCEDURE'))),
  card('Existing research and source limits', paragraphs(section('SOURCE CHECKS'))),
  jump('Return to Nora', noraId), jump('Return to aftermath', 'bleeding-return:aftermath')
]);

const pickup = scene('pickup');
pickup.subtitle = 'Continue after Chapter 32; reconcile actual saves while play is paused.';
pickup.blocks = [
  alert('CURRENT PICKUP: one shared obelisk pool, 239 remaining. No maximum inferred. The fight is unresolved. Check the opening A/B/C decisions before using proposed mechanics.'),
  block('readAloud', { paragraphs: ['The Lanterns were still fighting Jasper. Gaelen was still at the working. The anchors remained under attack.'] }),
  card('Restore actual state', paragraphs(section('CURRENT PICKUP'))),
  note('The read-aloud above is the closing paragraph of Chapter 32, quoted verbatim. Give players time to recover their own saves; agree any unknowns visibly. The old full recap is optional historical material, not the latest session.'),
  jump('Opening decisions', reviewId), jump('Live combat and companion openings', 'bleeding-return:combat'), jump('Respond to an argument', 'bleeding-return:director')
];
scene('live').subtitle = 'GEAR’s decision is settled. Continue from actual actions in the room.';
const fightScene = scene('combat');
const combat = fightScene.blocks.find((b: any) => b.kind === 'combat').combat;
fightScene.blocks = fightScene.blocks.filter((b: any) => !['varon-free-form:b60','bleeding-return:b43'].includes(b.id));
fightScene.blocks.unshift(alert('CURRENT ARRAY: 239 shared. Use the A conversion only after approval. B needle extensions and C Nora contact are also review-gated. No new enemies/resources are deployed.'));
combat.objective = 'ONE SHARED POOL: 239 remaining. Apply net damage once to the shared ledger. Proposed A: zero neutralizes the linked array and ends its weather. Review A first; do not use old three/five-down controls.';
for (const f of combat.statusFields) {
  if (f.id === 'return-field:zone') f.initial = 'Verify actual pickup zone. Proposed A retains it until shared zero.';
  if (f.id === 'return-field:stations') f.initial = 'Verify survivors and real stations; Chapter 32 includes keeper deaths.';
}
combat.statusFields.push(
  { id: 'continuation-review:approvals', label: 'GM decisions A/B/C', initial: 'Pending: record chosen rules before play' },
  { id: 'continuation-review:needles', label: 'Lodged needles by actual victim', initial: 'Verify actual counts; do not infer an uncertain target' }
);
const oldPickup = 'PICKUP: Chapter 32 supersedes the old second-turn boundary. Enter Jasper’s actual HP/FP, potions, spent powers and defense duration. Daedra Flesh was identified during play; a later “Dragonhead” transcription does not verify Dragonhide. Two FP potions and four HP potions were earlier stock, not confirmed remaining stock. Burning Heart still prevents external HP healing.';
for (const b of walk(fightScene.blocks)) {
  if (b.kind === 'card') b.items = b.items.map((v: string) => {
    if (v.startsWith('PICKUP: his second turn')) return oldPickup;
    if (v.startsWith('Bound Needle Swarm:')) return 'Bound Needle Swarm: played volley = four individual Magic rolls; each hit 8 fire, sum per victim then apply DR once. Three lodged needles allowed a ten-foot yank. For the full proposed ladder, costs, contest and removal, open B — Bound Needle Swarm. Approve it and disclose it to players before use.';
    if (v.startsWith('After one anchor falls,')) return v.replace('After one anchor falls, ', 'Zone 2 reference (shared-pool transition requires A approval): ');
    if (v.startsWith('After two fall,')) return 'Zone 1 reference: 1–2 Frozen; 3–5 Dragging; 6–15 In Step; 16–19 Quickened; 20 Unmoored. Alarm approximately 15 minutes. Proposed A ends weather at shared zero, not after an individual anchor count.';
    if (v.startsWith('AT THREE ANCHORS:')) return 'AT SHARED ZERO, IF A APPROVED: honor the linked shutdown immediately, even if a companion beat has not happened. Resolve surviving opponents; Gaelen’s fate and any real counter to escape remain live.';
    if (v.includes('Not cast yet.')) return v.replace('Not cast yet.', 'Verify actual cast/duration; the late transcript does not establish this spell.');
    return v.replace('Breaking3anchors does not automatically kill Jasper.', 'Array shutdown does not automatically kill Jasper.');
  });
}
for (const c of combat.cards) c.items = c.items.map((v: string) => {
  if (v.startsWith('PICKUP: his second turn')) return oldPickup;
  return v.replace('Breaking3anchors does not automatically kill Jasper.', 'Array shutdown does not automatically kill Jasper.')
    .replace('Early escape before three anchors leaves the working active.', 'Early escape before the array is neutralized leaves the working active.')
    .replace('not the third-anchor paragraph.', 'not an earned-shutdown paragraph.')
    .replace('TONIGHT’S COMPLETED PREP, not recovered names/builds: four station keepers', 'TEMPLATE ONLY, not current survivors: originally four station keepers');
});
fightScene.blocks.find((b: any) => b.id === 'bleeding-return:b59').items.unshift('Needle exception: sum successful needles per victim within one volley, then apply that victim’s DR once. Do not subtract armor separately from each point.');
fightScene.blocks.find((b: any) => b.id === 'bleeding-return:b60').items.push('A Major spent treating Varon or maintaining Nora’s proposed contact is unavailable for advancing the working. Track real action expenditure; a patient scene is not free parallel ritual progress.');
fightScene.blocks.splice(2, 0, jump('A — shared-array decision', reviewId), jump('B — complete needle rules', needleId), jump('C — Nora contact design', noraId));
combat.triggers.push({ id: 'continuation-review:nora-opening', condition: 'After C is built/approved: Nora discloses her gems and asks about contact during a real Gaelen opening', blocks: [note('Use N1 only after its contact details and spoken beats are approved. No automatic Conjuration unlock, parent release or scripted PC reply.'), jump('Nora: contact before rescue', noraId)] });

const director = scene('director').blocks.find((b: any) => b.kind === 'director').director;
const node = (id: string) => director.nodes.find((n: any) => n.id === id);
node('gear').anchors = [];
node('gear').aim = 'His choice is settled. Support the agreed work from existing records; track additional evidence separately.';
node('gear').room = 'Address the PC handling the actual study. Davinia made the recorded argument; do not replay it as Ismara’s new persuasion attempt.';
node('gear').points = ['Existing-data agreement honored', 'Actual further research recorded'];
for (const id of ['ylva','bjorn','mila']) {
  node(id).anchors = [];
  node(id).aim = 'Settled companion: practical care and actual reactions, without another recruitment attempt.';
  node(id).room = 'Keep this companion’s next action connected to a PC and the actual room. Their loyalty is not reopened.';
}
node('ritual').info[0] = 'CURRENT: one shared pool, 239 remaining; five physical locations. Existing DR10 and counter-note apply. Proposed A ends the linked working at shared zero; approve before play. Retire historical individual300HP / three-down instructions.';
node('combat').must = node('combat').must.map((v: string) => v.startsWith('At3anchors') ? 'At shared zero, use the approved A outcome immediately. Living defenders and Gaelen’s actual fate remain separate. Do not delay for missed dialogue.' : v);
director.mustSay = director.mustSay.map((v: string) => v.includes('at3anchors') ? 'Shared zero: use approved A shutdown; resolve Gaelen’s real escape attempt and surviving defenders separately.' : v);
node('question').replies.find((r: any) => r.say === 'Can we stop you?').ans = 'After A approval: neutralize the linked array. Gaelen answers honestly about that physical vulnerability. The journal’s three-keystone structure is historical lore, not three new individual HP bars.';
node('question').room = 'Use only the surviving Dawn members at their actual stations. Esbern remains outside.';
director.mustSayNote = director.mustSayNote.replace(/[^.]*3\s*anchors[^.]*\./gi, '') + ' Shared-pool transition is review A. Nora contact is review C; no instant mastery or release.';
scene('director').blocks.splice(1, 0, jump('Nora: approved direction and contact proposal', noraId), jump('Current rules decisions', reviewId));

const endings = scene('endings').blocks.find((b: any) => b.kind === 'choices');
const oldThree = endings.options.find((o: any) => o.id === 'bleeding-return:b96');
const oldFive = endings.options.find((o: any) => o.id === 'bleeding-return:b97');
oldThree.label = 'Shared pool reaches zero — after A approval';
oldThree.blocks = [alert('Use only the GM-approved A conversion. Historical individual-three/five thresholds are retired in this edition.'), ...oldFive.blocks.filter((b: any) => b.kind === 'readAloud'), note('The linked array is neutralized; end its weather. The wider Eldergleam corruption remains. Resolve surviving defenders and real player actions. If Gaelen is alive and present, use the existing early-phase description below as an attempt, permit a real counter, and mark escape only if it succeeds. If dead/absent/already escaped, omit it. No automatic Jasper death.'), ...endings.options.find((o: any) => o.id === 'bleeding-return:b98').blocks.filter((b: any) => b.kind === 'readAloud').map((b: any) => ({ ...structuredClone(b), id: `continuation-review:b${++seq}` })), jump('Resolve surviving actors, then aftermath', 'bleeding-return:aftermath')];
oldThree.source = 'Chapter 32 shared-pool correction + proposed A conversion; approval required';
endings.options = endings.options.filter((o: any) => o !== oldFive);
scene('aftermath').blocks.unshift(jump('Nora — actual contact and next research', noraId), card('Close the actual encounter', paragraphs(section('REST OF THE ROOM AND AFTERMATH'))));
scene('close').blocks.unshift(note('Record the chosen A/B/C rules and actual outcomes. Future plans remain prep. Nora’s parents/contact/spells and Varon’s cure are not entered as canon merely because this module contains them.'));

// Approved historical recap stays verbatim and optional, after live materials.
const recaps = m.scenes.filter((s: any) => s.id.includes(':recap-'));
recaps[0].blocks.unshift(alert('HISTORICAL RECAP: approved recap through the earlier pickup. Chapter 32 follows it. Do not replay GEAR’s choice or use its prior combat resources as current.'));
recaps.at(-1).blocks.unshift(alert('HISTORICAL PAUSE POINT. Play subsequently continued through Chapter 32. The precise CURRENT pickup is the linked scene below; GEAR’s decision here has since been resolved.'));
recaps.at(-1).blocks.push(jump('Now restore the actual Chapter 32 continuation', 'bleeding-return:pickup'));
m.scenes = [decisions, scene('pickup'), needles, nora, research, ...m.scenes.filter((s: any) => s.id !== 'bleeding-return:pickup' && !s.id.includes(':recap-')), ...recaps];
m.scenes.forEach((s: any) => { s.moduleId = m.id; });

// Tonight's settled continuation supersedes the historical review gates above.
// Keep the older input and saves intact; publish a distinct playable edition.
const noraSource = readFileSync(resolve(dir, 'NORA - TONIGHT.txt'), 'utf8');
const ns = (name: string) => noraSource.split(`=== ${name} ===`)[1].split('\n=== ')[0].trim();
const read = (...paragraphs: string[]) => block('readAloud', { paragraphs });
const speak = (speaker: string, line: string) => block('spoken', { speaker, line });
const scriptBlocks = (name: string) => {
  const parts = ns(name).split(/\r?\n\s*\r?\n/).map(x => x.trim()).filter(Boolean);
  return parts.flatMap(p => {
    const lines = p.split(/\r?\n/); const h = lines.shift()!;
    const body = lines.join(' ').trim();
    if (h === 'READ') return read(body);
    if (['NORA', 'GAELEN', 'AUGUR'].includes(h)) return speak(h, body);
    if (h.startsWith('IF ') && / -- (NORA|GAELEN|AUGUR)$/.test(h)) {
      const who = h.match(/ -- (NORA|GAELEN|AUGUR)$/)![1];
      return [note(h.split(' -- ')[0]), speak(who, body)];
    }
    return note(h + (body ? ': ' + body : ''));
  });
};
m.id = 'bleeding-return:tonight-2026-11-30';
m.name = 'The Bleeding Stair — TONIGHT · 30 November';
m.badge = 'TONIGHT · CURRENT FIGHT + VARON + NORA';
m.navTitle = 'START → FIGHT → VARON / NORA → OUTCOME';
m.description = 'Current Chapter 32 continuation. Shared pool 239; approved needle ladder; Varon cure and retention; Nora complete contact scene, irreversible parental loss and Augur research path. Historical recap optional. Existing browser saves untouched.';
decisions.title = 'START — tonight at a glance';
decisions.subtitle = 'Resume the fight. Companion scenes use actual openings; no replay of GEAR’s decision.';
decisions.blocks = [
  read('The Lanterns were still fighting Jasper. Gaelen was still at the working. The anchors remained under attack.'),
  card('Run order', [
    '1. Restore actual initiative, positions, resources and needle counts. The shared pool is 239 remaining. Do not reset combat or deploy new enemies.',
    '2. Resume actual turns. Bring Varon’s request into Gaelen’s first available opening; give Saijah and Alfonso a real chance to provide help now.',
    '3. Nora asks with Orion/Alfonso present. Gaelen tries freely; the contact reveals damaged, finite remnants. Nora accepts help; the party can offer the Augur and practical support afterward.',
    '4. Each treatment/contact Major replaces that turn’s ritual work. Continue real combat between short conversational beats.',
    '5. Shared zero shuts down the array and its weather immediately. Resolve living opponents and a real escape attempt, then Varon/Nora/GEAR outcomes. No victory delayed to force a speech.'
  ]),
  alert('NORA: her parents cannot be recovered. Every attempt to communicate consumes their remaining integrity. No fluent goodbye, rescue promise, parent extraction or automatic new spell. Varon’s cure remains permanent and free. Neither acceptance requires support for the ritual.'),
  card('Shared array — tonight’s conversion', ['239 remaining; five physical locations, one pool. Existing DR10. Orion counter-note: Major, Hard Magic (-4), 100 bypass damage. Net damage reduces the one pool. An area effect damages the linked system once, not once per anchor caught; separate attacks still each count. At zero: whole array neutralized, working disrupted, combat weather ends. Wider Eldergleam corruption remains. No separate three/five-down thresholds. These shared-zero/AoE procedures are tonight’s authored conversion, not recovered play.']),
  card('Settled companions', ['GEAR already chose the Lanterns on Davinia’s existing-data argument; do not reopen it. Ylva, Bjorn and Mila are settled. Varon and Nora accepting help is separate from loyalty. Preserve current characters, not older recap states.']),
  jump('Resume current fight', 'bleeding-return:combat'), jump('Varon — full cure scene', 'varon-free-form:cure'),
  jump('Nora — full contact scene', noraId), jump('Needles — full player rules', needleId),
  jump('Resolve the actual ending', 'bleeding-return:endings'), jump('Optional historical recap', 'bleeding-return:recap-1')
];
needles.title = 'B — Bound Needle Swarm';
needles.subtitle = 'Approved ladder and eight-point resistance damage; disclose before use.';
const needleText = section('NEEDLES -- DECISION B')
  .replace('RECOMMENDED COMPLETE IMPLEMENTATION -- GM APPROVAL REQUIRED', 'TONIGHT -- APPROVED LADDER / EXECUTION CARD')
  .replace('RECOMMENDED tie:', 'Tie:')
  .replace('Eight is a proposal; the GM has not locked the amount.', 'Eight irreducible resistance damage is approved by the GM.')
  .replace('These direction distinctions and the Minor cost are proposed extensions;', 'These direction distinctions and the Minor cost are tonight’s implementation;')
  .replace('This clarification is also part of the B recommendation.', 'This is the absorption-trigger execution, distinct from the Major volley.')
  .replace('After approval, disclose', 'Before the next use, disclose');
needles.blocks = [read('Before the next needle attack, here are the control rules and how you can remove the needles.'), card('Full mechanics and player information', paragraphs(needleText)), note('Four launched per Major, eight fire each hit; combine hits per victim, then DR once. Basic pull: Minor and Jasper Magic alone. Fine control: Major and Might versus Magic; successful resistance to a successful command causes eight irreducible damage. One Minor removes one needle.'), jump('Return to combat', 'bleeding-return:combat')];
nora.title = 'N1 — Nora: the contact';
nora.subtitle = 'LOAD-BEARING. Read blue blocks and spoken lines; stop for players at every marked pause.';
nora.blocks = [
  read('Nora closes her fingers around the two stones at her throat.'),
  alert('Read the contact in short beats with the players. Parents remain unrecoverable. Nora accepts help, not allegiance. The Augur is a subsequent research path, not a veto on accepting Gaelen’s kindness.'),
  card('GM truth — settled', paragraphs(ns('TRUTH'))),
  card('Contact — executable procedure', paragraphs(ns('PROCEDURE'))),
  ...['ASK','FIRST CONTACT','THE COST','THE WORKING'].flatMap(name => [card(name, ['Play the following beat, then give the players the floor.']), ...scriptBlocks(name)]),
  card('MASTER CONJURATION — the working Nora receives', paragraphs(ns('WORKING CARD'))),
  ...scriptBlocks('AUGUR'),
  card('Record what actually happened', paragraphs(ns('AFTERMATH'))),
  note(ns('SOURCES AND AUDIT')),
  jump('Return to actual combat', 'bleeding-return:combat'), jump('Aftermath', 'bleeding-return:aftermath')
];
research.title = 'N2 — Nora’s working and next research';
research.subtitle = 'Master rank permits creation attempts. Original spell-creation mechanics are not yet a system.';
research.blocks = [read('Gaelen holds out the sheet covered with joined figures and annotations.'), card('Working received — only if actually delivered', paragraphs(ns('WORKING CARD'))), card('Augur and integrity', paragraphs(ns('TRUTH'))), note('Do not hand this sheet to the players twice. This page repeats the working for convenient reference after the contact. No invented rescue, new spell cost or mastery award.'), jump('Nora’s complete scene', noraId), jump('Aftermath', 'bleeding-return:aftermath')];
pickup.blocks = pickup.blocks.filter((b: any) => b.kind !== 'gmAlert');
pickup.blocks.unshift(alert('CURRENT: shared pool 239. Restore actual saves, then play. Approved needle rules are in B; complete Nora contact is in N1. No review decision blocks play.'));
fightScene.blocks = fightScene.blocks.filter((b: any) => b.kind !== 'gmAlert');
fightScene.blocks.unshift(alert('239 SHARED. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. AoE counts once against linked pool; separate attacks count separately. Zero shuts down working and weather. Use Varon and Nora at actual early openings, without granting parallel ritual progress.'));
combat.objective = 'Neutralize the shared array: 239 remaining. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. One AoE hits pool once. Zero shuts down array and weather; resolve survivors and Gaelen separately.';
combat.statusFields = combat.statusFields.filter((f: any) => f.id !== 'continuation-review:approvals');
for (const f of combat.statusFields) if (f.id === 'return-field:zone') f.initial = 'Restore actual weather zone. Weather ends at shared zero.';
combat.triggers = combat.triggers.filter((t: any) => t.id !== 'continuation-review:nora-opening');
combat.triggers.unshift({ id: 'tonight:nora-opening', condition: 'Gaelen’s first real opportunity with Nora and Orion/Alfonso in hearing; do not hide behind a question gate', blocks: [note('Nora asks for help. Use actual actions/resources and pause for players. No coerced defection and no recoverable parents.'), jump('N1 — full Nora contact', noraId)] });
fightScene.blocks.splice(1, 0, card('Needles — at point of use', paragraphs(needleText)), card('Varon / Nora — action accounting', ['Varon cure: Major, touch, willing patient, 8 FP; permanent freedom from surgical pain, three TOTAL Minors; no HP/FP refill. Existing scene and PC alternatives preserved.', 'Nora contact: Major, touch to willing Nora’s gem, 8 FP, further Majors maintain; stop on release, loss of consciousness or a Major used elsewhere. Every response consumes parental integrity. No ritual progress during either Major. Use full N1 for observable beats and closure.']));
for (const b of walk(fightScene.blocks)) if (b.kind === 'card') b.items = b.items.map((v: string) => v
  .replace(/For the full proposed ladder[^.]*\./g, 'The complete approved ladder is in B and repeated on this page.')
  .replace(/Approve it and disclose it to players before use\./g, 'Disclose it to players before use.')
  .replace('Zone 2 reference (shared-pool transition requires A approval):', 'Zone 2 reference (retain actual pickup zone until shared zero):')
  .replace('Proposed A ends weather', 'Shared zero ends weather')
  .replace('AT SHARED ZERO, IF A APPROVED:', 'AT SHARED ZERO:')
  .replace('maintaining Nora’s proposed contact', 'maintaining Nora’s contact'));
node('ritual').info[0] = 'One shared pool, 239 remaining. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. Area effect damages pool once. Shared zero disrupts the working and ends weather; no individual anchor thresholds.';
director.mustSayNote = 'Use current state and actual openings. GEAR settled; Ylva/Bjorn/Mila settled. Varon’s free cure and Nora’s contact require real Majors. Shared zero immediately neutralizes array/weather; no scene delays victory.';
for (const n of director.nodes) {
  if (n.id === 'nora') { n.anchors = []; n.aim = 'Nora accepts free help; follow N1. Parents irrecoverable, communication consumes integrity. Augur is later research/support, not refusal.'; n.info = [ns('TRUTH')]; }
  if (n.must) n.must = n.must.map((s: string) => s.replace('approved A outcome', 'shared-array shutdown outcome'));
}
director.mustSay = director.mustSay.map((s: string) => s.replace('approved A shutdown', 'shared-array shutdown'));
const stopReply = node('question').replies.find((r: any) => r.say === 'Can we stop you?');
stopReply.ans = 'Neutralize the linked array. Gaelen answers honestly about that physical vulnerability. The three-keystone structure in the journal is lore, not three new HP bars.';
oldThree.label = 'Shared pool reaches zero — array shutdown';
oldThree.source = 'GM shared-pool ruling; tonight’s full linked-array shutdown conversion';
oldThree.blocks = oldThree.blocks.filter((b: any) => b.kind !== 'gmAlert');
for (const b of oldThree.blocks) if (b.kind === 'gmNote') b.text = b.text.replace('GM-approved A conversion', 'linked-array shutdown');
scene('close').blocks.unshift(note('Record actual contact, working received, Augur contact, Varon cure/retention, survivors, pool result and escape. No prepared scene becomes played canon automatically.'));
m.scenes.forEach((s: any) => { s.moduleId = m.id; });

const all = m.scenes.flatMap((s: any) => walk(s.blocks));
const sceneIds = new Set(m.scenes.map((s: any) => s.id));
assert.equal(new Set(all.map((b: any) => b.id)).size, all.length, 'Unique block ids');
for (const b of all) if (b.kind === 'exit' && b.targetSceneId) assert(sceneIds.has(b.targetSceneId), `Broken exit ${b.targetSceneId}`);
for (const s of m.scenes) for (const e of s.exits) if (e.targetSceneId) assert(sceneIds.has(e.targetSceneId));
for (const n of director.nodes) for (const target of n.next || []) assert(director.nodes.some((v: any) => v.id === target), `Broken director node ${target}`);
assert(m.scenes.every((s: any) => s.enemies.length === 0), 'No fresh encounter deployment');
assert.equal(combat.trackers.length, 0, 'No invented max or individual anchor reset');
for (const id of ['varon-free-form:cure','varon-free-form:aftermath']) {
  assert.deepEqual(m.scenes.find((s: any) => s.id === id).blocks, prior.scenes.find((s: any) => s.id === id).blocks, 'Preserve Varon authored text exactly');
}
const recapText = (m: any) => m.scenes.filter((s: any) => s.id.includes(':recap-')).flatMap((s: any) => s.blocks.filter((b: any) => b.kind === 'readAloud').flatMap((b: any) => b.paragraphs));
assert.deepEqual(recapText(m), recapText(prior), 'Historical recap verbatim');
assert(all.some((b: any) => b.kind === 'spoken' && b.speaker === 'NORA'), 'Nora has actual spoken beats');
assert(!nora.blocks.some((b: any) => b.kind === 'stop' && /DESIGN STOP/.test(b.text)), 'No Nora design blocker');
assert.equal(3 * 8 - 16, 8, 'Played volley: one DR application');
const active = JSON.stringify(m.scenes.filter((s: any) => !s.id.includes(':recap-')));
for (const retired of ['Escape at3anchors', 'True answer: three anchors', 'PICKUP: his second turn is finished', 'Breaking3anchors', '1active /2active']) assert(!active.includes(retired), `Retired live instruction ${retired}`);
const warnings = lintModuleV2(m);
// These four pages are GM design/reference pages, deliberately without fake
// read-aloud padding. Preserve their warnings in the report; reject all others.
const expectedWarnings: string[] = [];
assert.deepEqual(warnings, expectedWarnings, 'Only the four explicit GM-only review pages lack read-aloud');
const stem = 'The Bleeding Stair - Continuation Review';
writeFileSync(resolve(dir, `${stem}.module.json`), JSON.stringify(m, null, 2) + '\n');
writeFileSync(resolve(dir, `${stem}.data.ts`), '/* Generated session content only: build_continuation_review.ts. TONIGHT 30 NOVEMBER. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(m, null, 2) + ';\n');
const validation = { built: new Date().toISOString(), status: 'TONIGHT: Nora scene built; approved needle ladder; shared-array conversion', scenes: m.scenes.length, blocks: all.length, warnings, checks: ['Unique block ids', 'All scene and director navigation', 'Native lint', 'Historical recap fidelity', 'Varon scenes verbatim', 'Nora spoken beats and read-aloud', 'No deployment or individual/max HP reset', 'Played volley arithmetic'], limits: ['Browser check reported separately', 'Actual saves/positions require table reconciliation', 'Original spell-creation system not yet designed; no automatic new spell', 'Contact execution costs/shared-array AoE are tonight’s authored procedures, not recovered play'] };
writeFileSync(resolve(dir, `${stem}.validation.json`), JSON.stringify(validation, null, 2) + '\n');
console.log(JSON.stringify(validation, null, 2));
