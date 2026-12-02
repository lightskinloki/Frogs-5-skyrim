// Content-only continuation edition. Preserves the November 23 module and saves.
// Bundle with the app's esbuild, alias @ to its src, then run the emitted cjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { lintModuleV2 } from 'C:/Users/fbrown/skyrim-codex/src/utils/sceneBlocks';
import type { CampaignModule, SceneBlock, SceneNode } from 'C:/Users/fbrown/skyrim-codex/src/types/campaign';

const dir = 'C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3';
const input = readFileSync(resolve(dir, 'VARON - FREEDOM OF FORM.txt'), 'utf8');
const module: CampaignModule = JSON.parse(readFileSync(resolve(dir, 'The Bleeding Stair - Tonight.module.json'), 'utf8'));
const baseline = structuredClone(module);
let seq = 0;
const b = (kind: string, data: any): SceneBlock => ({ id: `varon-free-form:b${++seq}`, kind, ...data } as SceneBlock);
const gm = (text: string) => b('gmNote', { text });
const alert = (text: string) => b('gmAlert', { text });
const card = (title: string, items: string[]) => b('card', { title, items });
const jump = (description: string, targetSceneId: string) => b('exit', { description, targetSceneId });
const section = (start: string, end: string) => input.split(start)[1].split(end)[0].trim();
const paras = (text: string) => text.split(/\r?\n\s*\r?\n/).map(p => p.replace(/\r?\n/g, ' ').trim()).filter(Boolean);

// One authored text source for spoken prose, conditions and stop points.
function script(text: string): SceneBlock[] {
  return text.split(/\r?\n\s*\r?\n/).filter(p => p.trim()).flatMap(p => {
    const lines = p.trim().split(/\r?\n/);
    const head = lines.shift()!;
    const body = lines.join(' ').trim();
    if (head.startsWith('READ ALOUD')) return [
      ...(head.includes('--') ? [gm(head)] : []),
      b('readAloud', { paragraphs: [body] })
    ];
    if (/^(GAELEN|VARON)(?: --|$)/.test(head)) return [
      ...(head.includes('--') ? [gm(head)] : []),
      b('spoken', { speaker: head.split(' --')[0], line: body })
    ];
    if (head.startsWith('STOP:')) return [b('stop', { text: [head.slice(5).trim(), body].filter(Boolean).join(' ') })];
    if (head === 'GM -- GIVE THESE TERMS ALOUD, NOT BEHIND A QUESTION GATE') return [
      gm('Give the full terms aloud before consent. This is plain GM clarification, not secret lore.'),
      b('readAloud', { paragraphs: [body] })
    ];
    return [gm([head, body].filter(Boolean).join(' '))];
  });
}
function scene(id: string, title: string, subtitle: string, blocks: SceneBlock[]): SceneNode {
  return { id, moduleId: module.id, title, subtitle, type: 'social', kind: 'conversation', schemaVersion: 2, blocks, enemies: [], exits: [], tags: ['Fire B', 'next-session-prep', 'Varon'] } as SceneNode;
}
const walk = (blocks: any[]): any[] => blocks.flatMap(x => [x, ...walk(x.blocks || []), ...(x.options || []).flatMap((o: any) => walk(o.blocks)), ...(x.kind === 'combat' ? [...x.combat.trackers.flatMap((t: any) => walk(t.triggerBlocks)), ...x.combat.triggers.flatMap((t: any) => walk(t.blocks))] : [])]);
const findScene = (id: string) => module.scenes.find(s => s.id === `bleeding-return:${id}`)!;

module.id = 'bleeding-return:next-prep-2026-11-24';
module.name = 'The Bleeding Stair — Next Session · Varon · IN PREPARATION';
module.badge = '24 NOVEMBER · VARON DESIGN SAVED';
module.navTitle = 'VARON: CURE → FREE FORM → STAY / LEAVE';
module.description = 'Varon’s approved unconditional cure, gradual Free Form, and possible Valenwood departure. Varon scenes first. Other companion prep and shared-pool encounter reconciliation are still in progress; this is not a certified complete next-session sheet.';
module.sourcePath = resolve(dir, 'The Bleeding Stair - Next Session.module.json');

const cureId = 'varon-free-form:cure';
const aftermathId = 'varon-free-form:aftermath';
const cure = scene(cureId, 'V1 — Varon: help without allegiance', 'Offer early in the live encounter. Real cure; no recruitment payment.', [
  alert('FUTURE PREP, NOT PLAYED. This replaces the old Varon defection branch. Start here to review Varon; do not replay the old entrance/GEAR decision. Other next-session prep remains unfinished.'),
  card('Locked purpose and player agency', paras(section('I. THE LOCKED DESIGN', 'II. WHAT IS SETTLED'))),
  ...script(section('III. THE LIVE SCENE', 'IV. AFTERMATH')),
  card('Cure implementation — NEW DEFAULTS, not previously approved numbers', paras(section('IMPLEMENTATION DEFAULTS -- NEW PREP, REVIEWABLE; NOT OLD RULES OR PLAY', 'FREE FORM -- LEARNING CARD'))),
  card('Free Form — complete current learning card; NEW implementation defaults', paras(section('FREE FORM -- LEARNING CARD (IMPLEMENTATION DEFAULTS)', 'III. THE LIVE SCENE'))),
  b('combat', { combat: {
    title: 'Varon — record actual outcome, not the plan', objective: 'Keep cure, progression and retention separate. These fields do not alter his character sheet automatically.',
    statusFields: [
      { id: 'varon-free-form:cure-state', label: 'Treatment / provider', initial: 'Not yet played' },
      { id: 'varon-free-form:form', label: 'Chosen resting form', initial: 'Breton proposed; consent not yet played' },
      { id: 'varon-free-form:stage', label: 'Control stage / daily study successes', initial: 'Not yet cured; no successes awarded' },
      { id: 'varon-free-form:minors', label: 'Minor actions / sheet update', initial: 'Normal until cure; then 3 TOTAL' },
      { id: 'varon-free-form:response', label: 'Party’s actual help / response', initial: 'Not yet played' },
      { id: 'varon-free-form:retention', label: 'Stay / Valenwood / other chosen result', initial: 'Unresolved; never automatic Dawn recruitment' }
    ], trackers: [], cards: [], triggers: [], enemies: [], tierNote: 'No encounter deployment, automatic healing, NPC mutation, loyalty roll, or resource reset.'
  } }),
  jump('Return to live combat', 'bleeding-return:combat'),
  jump('Afterward: staying or leaving', aftermathId)
]);
const aftermath = scene(aftermathId, 'V2 — Varon: what freedom means afterward', 'Retained convictions or Valenwood. The cure is never a loyalty transaction.', [
  alert('Use the actual cure/party response. A cured Varon does not join the Dawn. He may stay, or choose his own road. Never decide Saijah’s reply.'),
  ...script(section('IV. AFTERMATH -- STAY OR LEAVE, NEVER AUTOMATIC DAWN RECRUITMENT', 'V. CONTINUITY AND SUPERSESSION')),
  card('Current source and supersession notes', paras(section('V. CONTINUITY AND SUPERSESSION', 'VOICE CHECK, WRITING GUIDE IX.0-8'))),
  card('Dialogue audit — IX.0–8', paras(input.split('VOICE CHECK, WRITING GUIDE IX.0-8')[1])),
  jump('Return to Varon’s treatment / ability card', cureId),
  jump('Return to the company’s aftermath', 'bleeding-return:aftermath')
]);

const allOriginal = module.scenes.flatMap(s => walk(s.blocks));
const director = allOriginal.find(x => x.kind === 'director').director;
const n = (id: string) => director.nodes.find((x: any) => x.id === id);
n('varon').aim = 'Freely help the man asking. Cure and retention are separate. No defection bargain.';
n('varon').anchors = [];
n('varon').info = [
  'Open V1 for the complete exchange, consent terms, effective-now PC alternatives, actual cure and Free Form progression. Do not improvise from the retired no-personal-cure node.',
  'Gaelen helps even if Varon stays with the Lanterns and continues opposing him. No oath, debt, concealed price, emotional mutilation or withdrawal of the cure.',
  'Varon discloses his own private request to Alfonso. Gaelen does not know it by authorial omniscience.',
  'Unless the party actually helps him now, Varon accepts the treatment. A promise or persuasion roll does not postpone it. Resolve physical interference as actual interference, not loyalty.',
  'Breton resting image; freedom of form develops through practice. Immediate 3 total Minors. Use V1’s full learning card; no instant unrestricted disguise.',
  'If he leaves afterward, use V2: Valenwood, warning Orion, awkward farewell with Saijah. He does not join the Dawn.'
];
n('varon').room = 'His hand at the ear scar is visible to Saijah/Alfonso. Give them the next action. Use the linked V1 scene.';
n('varon').points = ['Help offered without allegiance', 'Real immediate alternative heard', 'Consent and complete terms', 'Actual cure recorded', 'Retention separate'];
n('saijah').room = 'Varon’s actual need can bring her into V1. She can help him or respect his choice; affection alone does not postpone relief.';
n('gear').info = ['ALREADY RESOLVED: Davinia pointed out that the relevant data was already in GEAR’s records. Working from it with the Lanterns was more useful than supplemental ritual observations and losing them as allies.', 'Do not rerun his decision, make it about affection, or replace it with a generic promise. Separate research/officiant evidence remains whatever was actually obtained.'];
for (const id of ['ylva', 'bjorn', 'mila']) n(id).info.push('SETTLED for this encounter: do not reopen loyalty. The Lanterns already met this companion’s immediate need.');
director.mustSayNote += ' Varon’s help is unconditional. Use V1, not the retired defection branch.';

const live = findScene('live');
live.blocks = [alert('GEAR’S CHOICE ALREADY HAPPENED. Do not repeat the old practical-choice opening.'), b('readAloud', { paragraphs: ['GEAR has chosen to work with you from the records he already holds. The fight around the anchors continues.'] }), card('What actually persuaded GEAR — GM clarification', n('gear').info), jump('Offer Varon real help', cureId), jump('Continue the live room', 'bleeding-return:director')];
const fightScene = findScene('combat');
const fight = fightScene.blocks.find((x: any) => x.kind === 'combat') as any;
const oldVaron = fight.combat.triggers.find((x: any) => x.id === 'return-varon-visible');
oldVaron.condition = 'First available Gaelen opening: Varon asks for actual help; Saijah/Alfonso can act';
oldVaron.blocks = [gm('Do not postpone behind generic speeches or a lore-question gate. Use the full V1 exchange. No automatic Dawn recruitment.'), jump('Varon: unconditional cure and control', cureId)];
const oldField = fight.combat.statusFields.find((x: any) => x.id === 'return-field:varon-choice');
oldField.label = 'Varon — cure / retention'; oldField.initial = 'Use V1 outcome fields; neither event has happened yet';
// The new shared pool is recorded, but its remaining weather/disruption design
// must not be silently invented. Disable historical individual-HP controls here.
fight.combat.trackers = [];
fight.combat.objective = 'PREP CHECK: GM’s shared obelisk pool has 239 remaining. Individual-anchor trackers are retired. Shared-pool disruption/weather conversion still needs explicit reconciliation before running the next session.';
fightScene.blocks.unshift(alert('NEXT SESSION IS STILL IN PREPARATION. Varon is integrated. Shared pool/weather, needle ladder and remaining companion work are not certified complete. Historical 3-of-5 ending text below is reference until reconciled; disabled old trackers cannot overwrite the shared pool.'));
fight.combat.statusFields.push({ id: 'varon-free-form:shared-pool', label: 'Shared obelisk pool — GM reported', initial: '239 remaining; maximum not reconstructed' });
for (const block of fightScene.blocks as any[]) if (block.kind === 'card' && block.title.includes('dramatic throughline')) {
  block.items = block.items.map((item: string) => item.startsWith('WHEN RELIEF IS OFFERED:') ? 'VARON: use V1. Immediate unconditional cure unless effective help now; party response determines retention, never automatic Dawn defection.' : item.startsWith('FIRST LIVE OPENING:') ? 'GEAR resolved last session through Davinia’s argument about existing data and useful allies. Begin the new Varon opportunity instead of replaying his choice.' : item);
}
const afterChoices = walk(findScene('aftermath').blocks).find((x: any) => x.kind === 'choices');
afterChoices.options.find((o: any) => o.label === 'Varon / Saijah / Alfonso').blocks = [gm('Resolve the actual treatment and retention, not the retired promise-to-talk-later exchange.'), jump('Varon’s actual aftermath', aftermathId)];
findScene('aftermath').blocks.unshift(gm('VARON UPDATE: use V2. If Gaelen cured him, pain is resolved permanently; Free Form control is developing. If party treatment succeeded, record that actual result. No automatic Dawn defection or reset to waiting.'));
for (const s of module.scenes) for (const block of walk(s.blocks)) {
  if (block.kind === 'gmNote' && block.text.startsWith('Close actual decisions before moving on:')) block.text = 'Close GEAR’s already-resolved choice and actual evidence; Varon’s actual provider, permanent cure, developing control and retention; Jasper’s fate; immediate care. Preserve earned victories and actual absences.';
  if (block.kind === 'card') block.items = block.items.map((v: string) => v.replace('Varon’s pain and mission remain.', 'Varon’s actual cure and chosen future are recorded in V1/V2; do not reset his pain after treatment.'));
}
findScene('director').blocks.splice(1, 0, jump('NEW: Varon — full unconditional help scene', cureId));
findScene('pickup').blocks = [alert('PREP EDITION AFTER CHAPTER 32. The old November 23 pickup is superseded. Read chapter 32 and actual saves; Orion took skooma; shared obelisk pool 239. Do not reset resources or guess a new maximum.'), b('readAloud', { paragraphs: ['Before we continue, check your remaining health, focus, and active effects. We are continuing the same fight.'] }), gm('This edition implements Varon first. Remaining companions and the full encounter pickup are still being prepared. Its old recap and non-Varon sections remain reference, not certification for next session.'), jump('Review Varon’s complete scene', cureId), jump('Review current combat-prep boundary', 'bleeding-return:combat')];
module.scenes = [cure, aftermath, ...module.scenes];
module.scenes.forEach(s => { s.moduleId = module.id; });

const all = module.scenes.flatMap(s => walk(s.blocks));
const ids = new Set(module.scenes.map(s => s.id));
for (const block of all) if (block.kind === 'exit' && block.targetSceneId) assert(ids.has(block.targetSceneId), `Broken exit ${block.targetSceneId}`);
for (const s of module.scenes) for (const exit of s.exits) if (exit.targetSceneId) assert(ids.has(exit.targetSceneId));
assert.equal(new Set(all.map(x => x.id)).size, all.length, 'Unique block ids');
assert(module.scenes.every(s => s.enemies.length === 0), 'Never deploy/reset live combat');
const spoken = all.filter(x => x.kind === 'spoken');
const authoredSpoken = [...section('III. THE LIVE SCENE', 'V. CONTINUITY AND SUPERSESSION').matchAll(/^(GAELEN|VARON)(?: --[^\r\n]*)?\r?\n([^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*)/gm)].map(m => ({ speaker: m[1], line: m[2].replace(/\r?\n/g, ' ').trim() }));
const actualSpoken = [cure, aftermath].flatMap(s => s.blocks.filter((x: any) => x.kind === 'spoken').map((x: any) => ({ speaker: x.speaker, line: x.line })));
assert.deepEqual(actualSpoken, authoredSpoken, 'Every authored Varon/Gaelen line stays spoken, verbatim and in order');
assert(!spoken.some(x => x.speaker === 'VARON' && x.line.includes('When we get out of here')));
assert(!JSON.stringify(n('varon')).includes('No personal cure promised'));
assert(!JSON.stringify(n('varon')).includes('Probably ONLY'));
assert.equal(fight.combat.trackers.length, 0, 'Retired five-anchor controls cannot be live in shared-pool prep');
const oldRecap = baseline.scenes.filter(s => s.id.includes(':recap-')).flatMap(s => s.blocks.filter(x => x.kind === 'readAloud').flatMap((x: any) => x.paragraphs));
const recap = module.scenes.filter(s => s.id.includes(':recap-')).flatMap(s => s.blocks.filter(x => x.kind === 'readAloud').flatMap((x: any) => x.paragraphs));
assert.deepEqual(recap, oldRecap, 'Historical approved recap preserved verbatim');
const warnings = lintModuleV2(module);
assert.deepEqual(warnings, [], 'Native scene linter');
const stem = 'The Bleeding Stair - Next Session';
writeFileSync(resolve(dir, `${stem}.module.json`), JSON.stringify(module, null, 2) + '\n');
writeFileSync(resolve(dir, `${stem}.data.ts`), '/* Generated content only. Source: build_varon_prep.ts and VARON - FREEDOM OF FORM.txt. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(module, null, 2) + ';\n');
const validation = { scenes: module.scenes.length, blocks: all.length, source: 'VARON - FREEDOM OF FORM.txt', warnings, status: 'Varon integrated; overall next-session prep incomplete', checks: ['Native schema/lint', 'Unique block ids', 'All navigation targets', 'Historical recap fidelity', 'Every new NPC line spoken verbatim/in order', 'No fresh combat deployment', 'Retired Varon defection branch replaced', 'Old shared-pool-incompatible trackers disabled'], built: new Date().toISOString() };
writeFileSync(resolve(dir, `${stem}.validation.json`), JSON.stringify(validation, null, 2) + '\n');
console.log(JSON.stringify(validation, null, 2));
