// Content-only finale edition. Original editions and browser saves stay intact.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { completeAftermath } from './build_finale_aftermath';
import { lintModuleV2, walkBlocks } from 'C:/Users/fbrown/skyrim-codex/src/utils/sceneBlocks';

const dir = 'C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3';
const old = JSON.parse(readFileSync(resolve(dir, 'The Bleeding Stair - Continuation Review.module.json'), 'utf8'));
const address = JSON.parse(readFileSync(resolve(dir, 'TONIGHT - TABLE ADDRESS.json'), 'utf8'));
const nora = readFileSync(resolve(dir, 'NORA - TONIGHT.txt'), 'utf8');
const form = readFileSync(resolve(dir, 'VARON - FREEDOM OF FORM.txt'), 'utf8');
const ns = (name: string) => nora.split(`=== ${name} ===`)[1].split('\n=== ')[0].trim();
const paras = (s: string) => s.split(/\r?\n\s*\r?\n/).map(p => p.replace(/\r?\n/g, ' ').trim()).filter(Boolean);
const oldScene = (key: string) => structuredClone(old.scenes.find((s: any) => s.id === key));
const prefix = 'bleeding-finale-1209';
let seq = 0;
const b = (kind: string, data: any) => ({ id: `${prefix}:b${++seq}`, kind, ...data });
const read = (...paragraphs: string[]) => b('readAloud', { paragraphs });
const note = (text: string) => b('gmNote', { text });
const alert = (text: string) => b('gmAlert', { text });
const say = (speaker: string, line: string) => b('spoken', { speaker, line });
const stop = (text: string) => b('stop', { text });
const card = (title: string, items: string[], open = false) => b('card', { title, items, open });
const jump = (description: string, key: string) => b('exit', { description, targetSceneId: `${prefix}:${key}` });
const option = (label: string, blocks: any[]) => ({ id: `${prefix}:o${++seq}`, label, blocks });
const choices = (prompt: string, options: any[]) => b('choices', { prompt, options });
const makeScene = (key: string, title: string, subtitle: string, blocks: any[], kind = 'scene') => ({
  id: `${prefix}:${key}`, moduleId: '', title, subtitle, kind,
  type: kind === 'combat' ? 'combat' : kind === 'conversation' ? 'social' : 'set-piece',
  blocks, enemies: [], exits: [], tags: ['Fire B', '9 December', 'final three rounds'], schemaVersion: 2
});
const moduleId = 'bleeding-return:finale-2026-12-09:three-fires';
const combatSource = oldScene('bleeding-return:combat');
const oldCombat = combatSource.blocks.find((x: any) => x.kind === 'combat').combat;
const ref = (title: string) => structuredClone(combatSource.blocks.find((x: any) => x.kind === 'card' && x.title === title));

const m: any = {
  id: moduleId, name: 'The Bleeding Stair — TONIGHT · 9 December · Finale, Aftermath & Three Fires',
  badge: '9 DECEMBER · FINALE & NEXT GATE', navTitle: 'ADDRESS → PICKUP → THREE ROUNDS → OUTCOME → CARE → THREE FIRES',
  description: 'Post-November-30 continuation: Ismara next; shared array 175 remaining (GM recollection); Varon already cured, Nora contact already closed. Three full initiative cycles remain. New edition; prior saves untouched.',
  sourcePath: resolve(dir, 'The Bleeding Stair - Final Three Rounds.module.json'), schemaVersion: 2, tierTables: [], scenes: []
};

const clock = [
  'GM CHANGE FOR TONIGHT: exactly THREE full initiative cycles from this pickup. Mark the boundary immediately BEFORE Ismara’s current turn. Round 1 ends when initiative returns to that boundary after every scheduled participant has had its turn opportunity. Lost/skipped/paralyzed turns still occupy their place. Do not end a round just because Ismara acts. Preserve the existing order.',
  'Implementation for the fixed finish: the already-running array now carries its own final three pulses. Ordinary opposition, attacking Gaelen, his incapacity or his departure does not pause those pulses. Shared zero is the explicit shutdown. This replaces the old unopposed-only / Major-maintenance completion procedure; it is a new GM pacing ruling, not recovered play. Tell the players the rule before resuming. Keepers cannot secretly add time or restore array HP.',
  'Resolve the ENTIRE final action of the cycle, all damage and immediate triggered effects, before its pulse. If that action reaches shared zero, shutdown wins; completion does not occur. If the pool remains above zero at the third pulse, completion happens immediately. No extra grace round, pending mandatory speech, or protected villain departure.',
  'Round 1: 3 remaining → 2. Round 2: 2 → 1. Round 3: 1 → 0 and completion if array still active. Update the Rounds remaining field manually. The app’s Advance round advances the log number ONLY; it does not decrement that field or run the ending. Do not press it mid-cycle.',
  'Jasper’s purchased Tempo, Unmoored extra turns, delayed actions and changed initiative NEVER create additional clock pulses. If an initiative reroll crosses the boundary, finish each actor’s one scheduled opportunity for this cycle, then establish the new order for the next cycle. No duplicated or lost turns from a reroll.',
  'Address, recap, rules clarification, safety pause and breaks consume no fictional rounds. In-character conversation uses brief exchanges on real turns; a truce does not stop the array. If they withdraw, keep counting the same rounds while resolving actual movement and pursuit. No new environmental damage or blocked exit is added merely to force a finale.'
];

m.scenes.push(makeScene('address', '00 — Before we start: table address', 'Read these bullets first, outside the fiction. No clock is running.', [
  b('list', { title: 'READ TO THE TABLE', items: address }),
  stop('Hear questions and concerns. Agree the conduct expectations before entering initiative. This is not a character speech or a loyalty test.'),
  note('Approved address preserved verbatim. The staff comparison uses the previously checked 2025 Hasbro worldwide headcount (4,520); no new claim about the size of a dedicated D&D team.'),
  jump('Restore the actual pickup', 'pickup')
], 'endings'));

m.scenes.push(makeScene('pickup', '01 — Where we actually stopped', 'Ismara next. 175 shared HP. Three cycles remain. No companion-scene replay.', [
  alert('START HERE AFTER THE ADDRESS. 175 remaining is the GM’s provisional recollection, not a reconstructed maximum. Retain actual character sheets, positions, dead keepers and spent resources. The fight has not ended.'),
  read('You are still in the undercroft beneath the mountain. Red light runs through the channels joining the obsidian anchors. The note beneath the floor is still sounding.',
    'Varon’s scars have closed. You saw him turn his wrist and run his thumb along his jaw, testing where the pain had been. He said it had stopped.',
    'Nora’s contact with her parents has ended. The broken shapes above her hands disappeared when Gaelen closed the connection. Saijah took the sheet he wrote and put it in her satchel. The anchors were still active when we stopped.'),
  b('list', { title: 'SAY THE MECHANICAL PICKUP ALOUD', items: [
    'We resume on Ismara’s turn. The five obelisks have ONE shared pool, currently 175 remaining. Their DR is 10. Damage to any one reduces that same pool; one area attack does not multiply across the obelisks.',
    'The ritual now has three full initiative rounds left. The array is carrying the final sequence; stopping Gaelen’s actions alone will not stop it. Bringing that shared pool to zero shuts it down immediately. I will mark the end of each round so the deadline is clear.',
    'Jasper is under the paralysis ruling we settled: one full round paralyzed, followed by his next turn without Minor Actions. Attacks that hit him during that full paralysis are critical hits, as announced at the table. The effect is already in place; we are not making you cast or pay for it again.',
    'Ismara had seven lodged needles at the last recorded count. Adjust only for a removal that actually happened. Varon now has three TOTAL Minor Actions on an ordinary turn. His cure does not refill HP or FP.'
  ] }),
  stop('Restore the map together. Ask everyone for their actual HP/FP and active conditions. Ask Jasper’s player for his current defenses, potion stock and spent absorptions. Agree any missing number openly and write it in the ledger. No resources are reset.'),
  card('Continuity that stays settled', [
    'GEAR chose the Lanterns through Davinia’s existing-records argument. The Augur recorded and scanned the working: the False Dragonborn route is unlocked regardless of ritual outcome. GEAR and the Augur still need a little more data to synthesize a workable ritual, or the party can pursue the Mysterium Xarxes as another route.',
    'Varon accepted the cure. Nora accepted the contact and received the working; Saijah holds it. Do not stage another offer, ask for renewed consent, refund their earlier costs, or narrate the encounters as unplayed.',
    'Nora saw deterioration. The complete protection/battery mechanism was not clearly disclosed in the recovered play. Explain it only through a present examination or conversation, not as something every character already knew.',
    'Orion took skooma. Preserve his actual dose, effects and time remaining; none is refilled by the real-world break.',
    'Ylva, Bjorn and Mila are settled companions. Mila remains aged. Mable’s remains are preserved in the upper den with Balthazar. Esbern is outside the bronze doors, not in this fight.',
    'The dust cloud may be amorphous in description; its board footprint is 10 feet by 10 feet (2×2 squares). It does not follow targets or grow without the actual action/ability. That boundary is already settled.'
  ]),
  jump('Open the live round ledger and run Ismara’s turn', 'combat')
], 'opening'));

const fields = [
  ['rounds', 'Ritual rounds remaining', '3'], ['pool', 'Shared obelisk HP remaining', '175'],
  ['boundary', 'Round boundary / initiative', 'Immediately before Ismara; preserve existing initiative'],
  ['paralysis', 'Jasper paralysis boundary', 'Mark one full cycle from the cast; then next Jasper turn has no Minors'],
  ['needles', 'Lodged needles', 'Ismara 7; other victims use actual counts'],
  ['jasper', 'Jasper current HP / FP / defense', 'Read actual sheet; no reset'],
  ['spent', 'Spent absorptions / potions / powers', 'Read actual sheet; critical paralysis exception already resolved'],
  ['zone', 'Current weather zone', 'Use saved zone; keep it until shutdown or completion'],
  ['stations', 'Living keepers / stations', 'Only actual survivors and map positions'],
  ['intact', 'GEAR intact scan', 'Unknown — check actual actions'],
  ['released', 'GEAR released scan', 'Unknown — check actual actions'],
  ['sample', 'GEAR sample', 'Unknown — check inventory'],
  ['quiet', 'Quiet Wish already heard?', 'Unknown — deliver at most once if not already played'],
  ['varon', 'Varon outcome', 'Cured; 3 total Minors; Stage 0; stay/leave unresolved'],
  ['nora', 'Nora / working / Augur', 'Contact closed; Saijah has working; Augur lead not yet played'],
  ['result', 'Ritual / Gaelen / Jasper result', 'Unresolved'],
  ['reconstruct', 'Agreed reconstructions / promises', 'Record any agreed numbers, not assumed facts']
].map(([key,label,initial]) => ({id: `${prefix}:field:${key}`,label,initial}));

const actorCards = structuredClone(oldCombat.cards);
actorCards[2].title = 'GEAR and the Augur — recorded working';
actorCards[2].items = ['The Augur has recorded and scanned the working. The False Dragonborn route is unlocked regardless of the ritual outcome.', 'GEAR and the Augur still need a little more data and synthesis to make a workable ritual; the precise remaining research is not yet specified. The Mysterium Xarxes is another path to the ritual.', 'The old intact-scan / released-scan / sample checklist is not a gate. Do not charge its FP or actions unless GEAR actually chooses a separate action using his existing abilities.'];
actorCards[0].items[0] = 'CURRENT: Jasper is paralyzed under the settled critical-cast exception. No purchased Tempo, reaction, Bonus or Free action bypasses the lost-action interval. After the full paralysis ends, his following turn has no Minors. Use actual saved HP/FP, potions and defense duration; never restore the earlier stock.';
actorCards[1].items = actorCards[1].items.map((x: string) => x.replace('They use their Major maintaining their actual station; this does not heal anchors, increase theirDR, or add a secret countdown.', 'Their station Major maintains their position in the working; it does not heal anchors, increase DR or alter tonight’s three-round clock. The array now completes independently unless its shared pool reaches zero.'));
actorCards[3].items[0] = 'Responds briefly while the final sequence runs. Never attacks, summons, uses Nymic Scream or acquires a new combat phase. Help already given remains real if he dies, escapes or loses. Quiet Wish only if not already heard.';
const combat = {
  title: 'FINAL THREE ROUNDS — persistent ledger', objective: '175 SHARED remaining · DR 10 · three cycles from Ismara boundary · shared zero stops the array immediately · final pulse resolves only after the cycle’s last action.',
  statusFields: fields, trackers: [], cards: actorCards, triggers: [], enemies: [],
  tierNote: 'Weather rolls are per character turn. Advance round is only a log control; manually update Ritual rounds remaining.'
};

m.scenes.push(makeScene('combat', '02 — LIVE: three rounds', 'Keep this open for initiative. Reference cards and both endings are one jump away.', [
  alert('Each cycle has one end pulse, not one pulse per action. Resolve final-action damage first. Zero pool at any time → shutdown. Third pulse with positive pool → completion. Do not wait for a companion scene.'),
  b('combat', { combat }),
  card('Clock — exact execution', clock),
  card('Current paralysis / absorption — settled table exception', [
    'The critical Mass Paralysis is already resolved. Jasper lost one complete round of actions; on his next turn after that interval he loses his Minors. Keep the exact cast boundary if known; otherwise agree the one-cycle boundary before Ismara resumes. Do not restart the duration every round.',
    'During the full paralysis, successful attacks on Jasper are critical, as the GM announced. They still need to hit and still apply DR. No free hits or retrospective re-roll of completed damage.',
    'The absorption charge used on that interaction stays spent. Refund only the spell’s actual base FP cost if that refund was not already recorded. Do not apply Unmaking again to erase the settled paralysis or forbid its caster from acting again.',
    'This is the table’s specific critical-cast / PC-on-PC absorption resolution. Other absorption charges retain their written behavior. Do not silently change a PC’s ability to match a new universal exception.'
  ]),
  choices('At the end of the full cycle', [
    option('First pulse — mark 2 remaining', [read('The red sap rises another span along the obsidian. The note beneath the floor grows louder. Dust lifts from the channels and hangs above them.'), note('Set Rounds remaining to 2. Advance the log round once. Return to the established boundary; no interruption or free actions are granted by this description.')]),
    option('Second pulse — mark 1 remaining', [read('The sap reaches the upper edges of the keystones. The separate notes settle into one. Red light gathers at the tips of the anchors.'), b('text', {text: 'SAY: One round remains. The next pulse completes the ritual if the array is still active.'}), note('Set Rounds remaining to 1. Advance the log once. Give every scheduled actor its final round opportunity before the last pulse.')]),
    option('Third pulse — array still above zero', [jump('Completion: run it now', 'completion')]),
    option('Array reached zero, including on the cycle’s last action', [jump('Immediate shutdown: no completion pulse', 'shutdown')])
  ]),
  jump('Jasper — complete usable rules', 'jasper'), jump('Needles — player-readable control rules', 'needles'),
  jump('Weather, keepers and common actions', 'rules'), jump('Gaelen: a response, truce or early exit', 'gaelen'),
  jump('Saijah at zero HP only', 'hircine'), jump('Withdrawal or party down', 'withdrawal')
], 'combat'));

const jasper = ref('Jasper — complete spell, Tempo, and defense reference');
jasper.items[0] = actorCards[0].items[0];
jasper.items = jasper.items.map((x: string) => x.startsWith('Two separate absorptions:') ? x + ' CURRENT EXCEPTION: the critical paralysis already resolved at the table persists for one full round, then no Minors on the next turn. The charge is already spent; do not rerun Unmaking on that cast.' : x);
m.scenes.push(makeScene('jasper', '03 — Jasper: assistant-player reference', 'Current sheet controls remaining resources. Full costs, action economy and defenses.', [
  alert('No actions while fully paralyzed. Personal Tempo does not bypass it. His guest player still chooses every target, action, surrender or final word.'),
  jasper,
  card('Defense and targeting: do not reprice the past', [
    'The last session announced a current defense value and duration. Use the actual saved current DR; do not promote a theoretical stacking maximum to his current DR. The printed spell reference is for a future legal cast, not proof those spells are all running now.',
    'Complete already-resolved casts and table exceptions stand. Future Fire Storm is centered on Jasper as printed; do not charge someone retroactively or replay the earlier dispute. Before an improvised expansion, state its exact action, area and limits, then settle once.'
  ]), jump('Needles — full handout', 'needles'), jump('Back to live initiative', 'combat')
], 'combat'));

m.scenes.push(makeScene('needles', '04 — Needle Swarm: give players these rules', 'Approved four-needle volley and full control ladder. No redesign tonight.', [
  b('handout', {title: 'Bound Needle Swarm — player rules', text: [
    'VOLLEY: Major; up to FOUR needles total, allocated before rolling; 30 feet and line of sight. Roll Jasper’s Magic separately for each. Each hit deals 8 fire. Add hits per victim, then subtract that victim’s DR once. Successful needles lodge even when DR absorbs the fire.',
    'BASIC COMMAND: one Minor; one victim; Jasper rolls Magic alone. 1 lodged needle: pull up to 10 feet toward him. 2: pull horizontally up to 10 feet in a chosen direction. 3: pull up to 10 feet in any direction. A basic pull remains basic even if more needles are present. Failure does nothing.',
    'FINE COMMAND: one Major; one victim. 4 needles: precise limb control such as opening a hand. 5: direct whole-body movement up to 10 feet. 6+: compel ONE ordinary weapon attack against a target within the victim’s actual reach.',
    'FINE RESISTANCE: Jasper rolls Magic; victim rolls Might, each against their own score. Jasper fails: nothing happens, no tearing. Jasper succeeds and victim fails: command occurs. Both succeed: lower die wins; a tie favors the resisting victim. If the victim resists a successful command, the victim takes 8 IRREDUCIBLE damage, once per command.',
    'A compelled attack uses the victim’s ordinary attack roll and weapon damage. It cannot force spells, powers, FP spending, power attacks, automatic critical hits, or payment from the victim’s future actions. Physical reach and walls still matter.',
    'REMOVE: one Minor removes one lodged needle. RECALL: Jasper’s existing Free recall removes them without free damage. No passive damage per needle and no new upkeep. Update the count immediately; it changes the available tier.',
    'SUMMON: Bonus, 5 FP; already summoned at this pickup. His absorption-triggered Bonus shot is ONE needle using its own Magic roll and 8 fire, not another four-needle volley. Extra Major slots may each buy a volley; one volley never exceeds four. Bonus/Free actions do not multiply with his Tempo.'
  ].join('\n\n') }),
  b('list', { title: 'Tell each victim their actual count before the next command', items: ['Ismara: 7 at the last recorded count, minus only removals actually made.', 'All other victims: actual table count. No invented transfer or restoration.', 'Three hits against DR16: 24 − 16 = 8 damage, with three needles lodged. Two hits on A and one on B: 16 against A and 8 against B, each with its own DR application.'] }),
  jump('Return to live initiative', 'combat')
], 'combat'));

const weather = ref('Tempo at this point of use');
weather.items = weather.items.filter((x: string) => !x.startsWith('The alarm changes'));
weather.items = weather.items.map((x: string) => x.replace(/Hidden alarm approximately 6 minutes\./, '').replace(/Alarm approximately 10 minutes\./, '').replace(/Alarm approximately 15 minutes\./, ''));
weather.items.push('Tonight’s completion is the three-cycle clock, not a real-time alarm. Keep the saved weather zone through this final sequence; do not turn real table debate into extra aging or ritual progress. Shutdown ends this array’s weather. On completion, time remains broken; if combat continues, retain the current weather rules. Once initiative ends, use the continuing temporal effects as fiction until further mechanics are established.');
const keepers = ref('Dawn keepers — complete attacks and interception');
keepers.items[0] = actorCards[1].items[0];
keepers.items[1] = actorCards[1].items[1];
const common = ref('Net damage, counter-tone, and common actions');
m.scenes.push(makeScene('rules', '05 — Weather, keepers and actions', 'Reference only: these pages never restart the encounter.', [
  weather, keepers, common,
  card('The shared array — point-of-use arithmetic', [
    'Five positions, ONE pool of 175 remaining. No separate bars, no invented maximum, no three-down threshold. DR10 is subtracted from each normal hit. Area damage counts ONCE against the linked array, even if it overlaps several obelisks. Separate attacks each count.',
    'Orion’s counter-tone: Major, Hard Magic (−4), 60 feet and line of sight, 100 bypass damage on success. Failure spends the action. Equality is success with an actual complication; do not turn it into no damage.',
    'Example from this pickup: a successful counter-tone leaves 75. A second successful counter-tone shuts down the array. It need not come from a new round if Orion actually has another legal Major. No mandatory extra phase.',
    'One ordinary 30-damage hit deals 20 after DR10, leaving 155 from the pickup. An area attack with that value also deals 20 to the ONE pool, not 100 because five locations were caught.'
  ]), jump('Return to live initiative', 'combat')
], 'combat'));

m.scenes.push(makeScene('gaelen', '06 — Gaelen: answer the person in front of him', 'Short responses on real turns. His help is real; the ritual’s risk is real.', [
  read('The red light keeps moving through the channels while you speak.'),
  alert('No opening recruitment circuit. Varon’s cure and Nora’s contact already happened. Gaelen never asks them to repay his help. Do not require every argument or scene before an earned shutdown.'),
  card('Portrayal and knowledge', [
    'He sincerely believes he is saving the world by freeing it from fixed forms. His care is real, sustained after refusal, not a villain mask. He knowingly accepts ending the world as it is; he does not guarantee its inhabitants keep separate selves or memories.',
    'He was surprised by Nora’s request and tried without knowing whether he could help. He has observed the contact’s deterioration; he has no sudden exhaustive Soul Cairn knowledge. He cannot restore her parents.',
    'Varon’s permanent cure does not depend on keeping Gaelen alive, agreeing with him or sparing the working. Do not add a curse, debt or hidden withdrawal clause.',
    'Gaelen’s current HP/FP are whatever remains. Template if needed for an actual attack: HP maximum40, FP maximum35, M8/A17/Magic21/Guile15, DR22 physical/23 spells, start-turn regeneration5 (Burning doubles it; Frost or Purifying Strike stops next regeneration). First zero uses Avoid Death→5 if unspent. No new phase.'
  ]),
  choices('Closest actual player response', [
    option('They ask whether people survive as themselves', [say('GAELEN', 'I don’t know whether we will remember. I don’t know whether we will remain separate.'), stop('Let the player answer. Their objection does not require discovering a lie. He does not acquire certainty to win the exchange.')]),
    option('They acknowledge his help, but still oppose the ritual', [say('GAELEN', 'You can still stop me.'), note('Give them the actual shared-array vulnerability in plain GM language if unclear. Kindness is not a demand for their conversion. Continue real turns.')]),
    option('They offer a truce or want to help', [stop('Ask EACH participating player what they actually do. Jasper’s player makes his own decision. Agree extraction, treatment or study in concrete actions. The array continues its three-cycle sequence unless shut down; a conversation does not freeze it.'), jump('Return to the clock', 'combat')]),
    option('They attack, restrain or block his departure', [note('Use actual actions, reach and effects. He does not retaliate. Cornered, he may attempt the already-established phase departure. State that his outline is separating, give eligible players the floor, and resolve their real counters before declaring escape. No new immunity, automatic successful escape, or invented free killing blow.'), read('Gaelen’s outline draws away from his body as he steps across the channel.'), stop('Ask the players with a legal response what they do. If there is no response, he leaves. If their actual effect prevents it, he remains. His death is honored; the active array still has its remaining pulses.' )]),
    option('A nearby PC can overhear the Quiet Wish — only if not already heard', [say('GAELEN', 'I want it to be perfect. Please... let it be perfect.'), note('Said over the work, to himself. Not performed to persuade a PC. Mark heard and do not repeat it as a required revelation.')])
  ]), jump('Back to initiative', 'combat')
], 'conversation'));

m.scenes.push(makeScene('shutdown', '07A — Shared zero: the working stops', 'Immediate, including on the final action of the third round.', [
  read('The final shard breaks. The last red channel dims, and the black sap draws back into the fissure beneath it. The note beneath the floor falls away. Loose dust drops onto the stone.'),
  alert('Mark ARRAY NEUTRALIZED, set shared HP to 0 and write STOPPED in Rounds remaining. Cancel all remaining ritual pulses and this array’s weather rolls. No automatic death, resurrection, resource refill, reversal of aging or cure of Eldergleam. Resolve effects already due from the actions actually taken.'),
  choices('Gaelen’s actual state', [
    option('Alive and present — departure attempt', [read('Gaelen releases the shard. His arm shifts a fraction ahead of his body. He steps across the red channel, and his outline draws out behind him.'), stop('This is an attempt, not a completed escape. Give eligible players their real counter opportunity now. A counter that actually prevents departure keeps him present. His death or capture stands.'), note('If no effective counter, mark escaped. If held, continue actual initiative or negotiate custody. No new combat phase, reinforcements or resurrection. He continues to offer no attacks.')]),
    option('Already dead, absent, escaped or captured', [note('Omit the departure text. Keep the earned state. If captured, hear the captors’ terms, resolve actual restraints and continue whatever danger remains. No resurrection to deliver a closing speech.')])
  ]),
  choices('Jasper and the surviving keepers', [
    option('Still fighting', [note('Continue their real turns under their remaining conditions. Jasper’s personal paid Tempo remains his own ability; mountain weather is off. Broken-array success does not automatically kill him or end the paralysis early. Keepers may defend themselves or withdraw; there is no station to maintain now.'), jump('Use combat references; clock remains STOPPED', 'jasper')]),
    option('Surrender, withdrawal or death has actually settled the danger', [note('Hear actual terms. The guest player controls Jasper’s surrender and last words. Keep dead keepers dead, living captives alive. Pick up only real loot.'), jump('After immediate danger', 'aftermath')])
  ]), jump('Conditional aftermath once the danger is resolved', 'aftermath')
], 'endings'));

m.scenes.push(makeScene('completion', '07B — Third pulse: the ritual completes', 'Run only at the third full-cycle boundary with shared HP above zero.', [
  read('The sap reaches the tops of the three keystones. The shards ring together, one note, held.',
    'The red light in the floor goes white. The root splits along every black crack at once. Dust rises from the channels, falls, and rises along the same path again.'),
  alert('Set Rounds remaining to 0 and mark COMPLETED, not disrupted. The Tower is fully corrupted and temporal flow across Tamriel breaks down. This is the same world outcome whether the party fought, withdrew, surrendered or negotiated. Breaking anchors afterward cannot undo the completed working. The campaign continues; do not invent an immediate damage blast or automatic deaths.'),
  choices('Gaelen at the release', [
    option('Alive and present', [read('Gaelen takes his hand off the anchor. Fire rises around him from the floor.'), stop('Give any eligible actual response before completing his departure. Do not use this sentence as immunity to a counter already established at the table.'), note('With no effective counter, the fire drops and he is gone. If prevented, keep him present and resolve his actual fate. His capture or death does not undo an already-completed pulse.')]),
    option('Dead, captured or already absent', [note('Completion occurs through the array; do not resurrect or teleport him. A captured Gaelen remains captured unless he actually escapes.')])
  ]),
  read('The white light runs up the split root and out of sight. Along the open channels, the black stain spreads beyond the grooves into the surrounding stone.'),
  b('list', { title: 'GM — exact consequence scope', items: [
    'The working fully corrupts the Throat: the Tower remains present, but the temporal order it supports breaks down across all Tamriel. The mountain’s distortions were the warning; time is now affected beyond it. Exact effects, locations and pace remain to be established through play. This is not a lesser effect caused by damage to the array.',
    'If combat continues, retain the current temporal weather rules. Once initiative ends, the corruption persists; do not keep rolling a combat action table for ordinary travel. Retain all actual aging, wounds and conditions. The ritual itself has finished.',
    'The wider Unmaking accelerates. High Hrothgar’s Way of the Voice/sanctuary victory is not automatically awarded. The Greybeards’ immediate condition remains undecided and must be discovered, not declared “all dead” from this room.',
    'Saijah’s mountain-linked distress worsens unless her chosen Hircine trade already silenced that channel. Describe pain, not new numerical penalties or involuntary belief. Eldergleam remains threatened.',
    'AP: 1 each for the defeated troll, retained even if the ritual completes. No additional ritual-success AP on this branch. Count the troll award once; if already recorded, do not award it again. No success-only altar dedication or automatic loot. Already-earned evidence, Varon’s permanent cure and Nora’s working remain theirs.'
  ] }),
  stop('Return to the actual combatants. Does Jasper keep fighting, stop, or leave? Ask his player. Do the Lanterns retreat, attempt capture, or continue fighting? Do not move any PC for them.'),
  note('Extraction remains the known stair to the bronze doors. Use actual movement, carried wounded and opponents’ choices. No new falling ceiling or locked door is authored here. If the party chooses to inspect the upper monastery, play that investigation later; this room gives no omniscient death report.'),
  jump('Withdrawal / wounded extraction', 'withdrawal'), jump('When immediate danger has ended, care and next choices', 'aftermath')
], 'endings'));

m.scenes.push(makeScene('withdrawal', '08 — Retreat, truce or party down', 'A real exit and real rescues. Neither a forced win nor a surprise TPK.', [
  read('The stairs behind you lead back toward the bronze doors.'),
  choices('What is happening now?', [
    option('They leave while the array is still active', [note('Use actual movement and transport of wounded along the known stair. Keep the three-cycle clock at its existing remainder; do not reset it because the camera moves. Jasper chooses actual pursuit; Gaelen does not chase. No free movement for either side. If an ally stays to attack the array, resolve that action before the relevant end pulse.'), jump('At the third pulse with pool above zero', 'completion')]),
    option('They leave after completion or shutdown', [note('The ritual outcome is already settled. Continue any real pursuit and outstanding harmful effect, then let them reach Esbern if they actually do. Stable travel does not require replaying every empty stair as combat. No automatic heal on arrival.'), jump('Safe enough to speak and treat wounds', 'aftermath')]),
    option('Some are down and others can still act', [note('Name the actual downed characters and surviving rescuers. Ask for actions: healing they actually possess, potion at reach, carrying or dragging, real surrender terms. Do not erase an ally’s opportunity for a speech. The active clock still uses scheduled turn opportunities, including incapacitated slots.'), jump('Use the live ledger', 'combat')]),
    option('Nobody on the party side can act', [note('Check surviving companions and actual established rescue powers first; do not forget NPCs. Jasper’s player chooses whether to stop attacking. Gaelen offers freely given help if alive, physically present and capable; he has no invented mass resurrection. If all real rescue is impossible, honor actual deaths and end at that state. Do not label unconscious PCs dead or conjure a reset.'), jump('Record the actual result', 'close')])
  ]), jump('Live clock if still active', 'combat')
], 'endings'));

m.scenes.push(makeScene('aftermath', '09 — After danger: give them room', 'Use the outcome they earned. Then Varon, Nora, evidence and the road.', [
  note('Read the appropriate opening below, never both. Do not imply the Lanterns won if the ritual completed. Companion interactions do not reverse the outcome.'),
  choices('Actual ritual result', [
    option('Array shut down', [read('The channels hold a dull red trace between the broken fragments. The floor has stopped vibrating. Beyond the chamber, the bronze doors stand where you left them.')]),
    option('Ritual completed / they withdrew', [read('Beyond the chamber, the bronze doors stand where you left them. Red light shows along the stair behind you.')])
  ]),
  stop('Name each survivor’s visible condition using their actual sheets. Ask: What does everyone do now? Let the party treat wounds, gather people, talk, leave or inspect. Do not begin an NPC-to-NPC cutscene while players wait.'),
  card('Care and logistics that cannot disappear', [
    'Use real healing, potions and rest rules; no automatic full recovery. Varon can suffer new ordinary injuries despite the cure. Jasper’s corpse/captive/survivor is whatever play produced.',
    'Nora has just cried through the contact. Ask Orion/Saijah/Alfonso whether they sit with her, look at the sheet or need space. Do not assign their feelings. Varon’s decision needs a present conversation, not a hidden affection check.',
    'If Bjorn needs help, bring that need to a player: Mable’s preserved remains and Balthazar are still in the upper den, and burial in the marsh remains promised. Do not leave them behind when selecting the next road.',
    'Mila and Ylva stay with the company under the established ruling. Do not manufacture defections to repeat the companion argument. Wounds and practical requests can still need attention.',
    'The Augur’s recording has unlocked the False Dragonborn route regardless of ritual outcome. GEAR and the Augur need a little more data to synthesize a usable ritual, or the party can pursue the Mysterium Xarxes as another route. Do not require the former intact-scan/released-scan/sample checklist.'
  ]),
  jump('Varon — stay or go', 'varon'), jump('Nora — the living next step', 'nora'), jump('GEAR — evidence and earned route', 'gear-reward'),
  jump('Successful disruption only: Saijah’s altar', 'altar'), jump('Successful disruption only: Greybeards', 'greybeards'), jump('Return to Esbern and choose the road', 'close')
], 'resolution'));

m.scenes.push(makeScene('varon', '10 — Varon chooses what comes next', 'His cure is settled. His future still belongs to him.', [
  read('Varon flexes his hand again. His thumb passes over the smooth skin behind his ear.'),
  say('VARON', 'It still doesn’t hurt.'),
  stop('Address Saijah or Alfonso, whichever is actually with him. Give them the floor. He can appreciate Gaelen and still oppose the ritual or stay with the Lanterns.'),
  card('Decide from actual treatment of him', [
    'Permanent and unconditional cure; three TOTAL Minors per ordinary turn; no allegiance, racial package or refill. Free Form remains Stage 0. Their respect for his choice and concrete support determine whether he stays, not the GM’s demand that they praise Gaelen.',
    'If they offer to travel, learn or help with his obligations, hear actual promises and scope. If he chooses to leave, give them an actual chance to answer before resolving departure. No single hidden loyalty TN, automatic Dawn recruitment or reversion to pain.'
  ]),
  choices('Run only his actual choice', [
    option('He stays', [say('VARON', 'I want to stay with you.'), stop('Hear the PC he addresses. If they ask him to deny the cure or condemn all Gaelen’s ideas, he can disagree without leaving automatically.'), say('VARON', 'He helped me. I’m going to remember that.'), note('Use the second line only if that subject is actually raised. Let future practical use of his new body carry his continuing interest. Do not turn him into a recurring philosophical lecture.')]),
    option('He chooses Valenwood', [say('VARON', 'I’m going to Valenwood. I want to see where I come from.'), stop('Let the addressed PC respond. Hear a concrete invitation before finalizing departure. Friendship and departure can coexist.'), note('When he can speak privately with Orion, deliver the following warning. This is the planned present development, not a retroactively discovered letter.'), say('VARON', 'Finish Hroki’s contract. The Brotherhood is discussing a contract on you. Grelod drew attention, and you’ve kept them waiting. You can still put this right. Be careful.'), stop('Give Orion room to answer; invent no dispatched assassin, named informant or new deadline.'), say('VARON', 'Good luck.'), read('Varon stops beside Saijah. His hand rises toward the scar behind his ear, then drops to his side.'), say('VARON', 'Vena. I…'), stop('Saijah has the next words. Do not script a kiss, pursuit or rejection. After her response, resolve his real farewell and record when/how he leaves safely.')]),
    option('They need more time / practical safety first', [note('Keep retention OPEN. Resolve wounds and extraction. He is not secretly defecting while the players rescue him; the cure persists. Return to this conversation at the first safe opportunity.')])
  ]),
  card('Free Form — complete present learning limits', paras(form.split('FREE FORM -- LEARNING CARD (IMPLEMENTATION DEFAULTS)')[1].split('III. THE LIVE SCENE')[0])),
  jump('Return to the company', 'aftermath')
], 'conversation'));

m.scenes.push(makeScene('nora', '11 — Nora: keep the notes, stay with her', 'The contact is over. The working is in Saijah’s satchel. This is the next step, not a second reveal.', [
  read('Nora touches one of the stones at her throat, then lowers her hand.'),
  say('NORA', 'Saijah, could we look at what he wrote?'),
  stop('Saijah chooses whether to take out the sheet. Give Orion and Alfonso room to join. Do not take an item out of a PC’s satchel for them. Nora wants company and understanding, not another immediate parental response.'),
  card('Give this clue now, not behind the right question', [
    'Once they look at the working, remind them aloud: You have contacted the Augur through a crystal. His mind remained in the College’s stone when the crystal was removed.',
    'The Augur is a concrete research partner. The crystal contacts him; it does not hold his entire soul. His continued existence is not proof that Nora’s consumed parents can be restored. Let the players form the comparison before he explains its limit.'
  ]),
  b('readAloud', {tag: 'GM REMINDER — when they inspect the sheet', paragraphs: ['You have contacted the Augur through a crystal. His mind remained in the College’s stone when the crystal was removed. You still have that possible source of help.']}),
  say('NORA', 'Could we ask him about this?'),
  choices('What help they actually offer', [
    option('They contact the Augur and the crystal is available', [note('Use the crystal’s actual availability. Do not restore a spent use. Where unknown, agree the state openly before spending it.'), say('AUGUR', 'Let me see the working. Tell me what happened when she spoke to them.'), stop('Let players describe the observed contact. Their evidence is the starting point, not a fresh narrated replay.'), say('NORA', 'They kept trying to hold my hand.'), stop('Let the players respond. Proceed to the research card; no test consumes the parents just to prove the cost.')]),
    option('Contact is unavailable / they preserve the evidence first', [say('NORA', 'Yes. Please keep the notes. I want to remember what happened.'), note('Document the visible fragments, Gaelen’s closure and the five operations. Preserve that for the next available contact. No new fetch quest or compulsory Winterhold journey blocks all progress.')]),
    option('They examine the bond or compare it to the Augur', [b('readAloud', {tag: 'GM FINDING — explain on examination', paragraphs: ['The protection attached to Nora and the attempted replies draw on the same finite remainder. The added communication can close while the protection remains. Each attempt to answer spends something that does not replenish. The Augur’s soul remained in Mundus; Nora’s parents were removed from that cycle. What they have already spent cannot be restored.']}), note('This is a finding available now, not information every character secretly knew last session. No test consumes the parents merely to prove it. If the Augur is actually in contact, he can give the distinction in his own words: “My soul remained here. What they have spent is gone.” Otherwise no voice from an unavailable crystal. No fluent parental goodbye, soul rescue or disguised resurrection.')])
  ]),
  card('GM truth — never a compulsory lore dump', paras(ns('TRUTH'))),
  b('handout', {title: 'Gaelen’s working — the sheet Saijah holds', text: ns('WORKING CARD')}),
  card('Concrete research tonight', [
    'Master Conjuration is required to attempt creation; Nora already has it. That is not an automatically learned spell. Spell-creation rules are not yet a published subsystem; do not invent a single-roll unlock, AP price or quota to make this scene seem finished.',
    'Tonight’s useful work: identify which gem/bond is being addressed, compare the five linked operations, mark where the translation preserved errors, and write a safe-closure condition. Ask the participating player what they inspect or contribute. Their actual school mastery and learned expertise determine what they can attempt; no requirement that every helper be a Master simply to keep notes.',
    'The Augur can help analyze continuity, identification and closure. He cannot replenish parental integrity, supply missing words, craft the entire spell for them or guarantee a rescue. Reopening the channel spends the parents; disclose that cost before any voluntary test.',
    'If they examine protection: it and the attempted replies draw on the same finite remainder. The protection still operates when the added communication closes. No new revival counter is assigned, and unknown remaining uses stay unknown. Give the observable causal finding, not an invented battery percentage.',
    'Her grief arc continues through the living. Nora may value Gaelen while working with the party. No demand that she renounce him as the price of care. End the scene on the help the players actually offer.'
  ]), jump('Return to the company', 'aftermath')
], 'conversation'));

// Retain already-built conditional reward scenes verbatim except navigation and
// edition labels. These are future outcomes, never asserted as already played.
for (const [oldKey,key,title] of [
  ['bleeding-return:hircine','hircine','12 — Only if Saijah reaches zero'],
  ['bleeding-return:altar','altar','13 — After shutdown: the root altar'],
  ['bleeding-return:gear-reward','gear-reward','14 — GEAR: the earned Razor route'],
  ['bleeding-return:greybeards','greybeards','15 — After shutdown: the Greybeards']
]) {
  const s = oldScene(oldKey);
  s.id = `${prefix}:${key}`; s.title = title;
  if (key === 'gear-reward') {
    const dissonance = s.blocks.find((x:any) => x.kind === 'card' && x.title.startsWith('Soul Dissonance'));
    s.subtitle = 'The Augur’s recording unlocks the route on either outcome. Further synthesis and materials remain.';
    s.blocks = [
      alert('UNLOCKED REGARDLESS OF THE RITUAL OUTCOME. The Augur recorded and scanned the working. The party has the foundational data; do not gate the route behind separate intact/released scans or a fragment.'),
      read('GEAR turns toward you. His lenses shift as he speaks.'),
      note('GEAR and the Augur need a little more data and collaborative synthesis to turn the recorded work into a ritual that will work. The precise additional data and synthesis procedure have not yet been specified: do not invent a mandatory checklist, duration, cost or completed ritual. The Mysterium Xarxes is an alternative way to obtain the ritual. Neither route grants the materials automatically.'),
      say('GEAR', 'The Augur recorded the working. We have the data. With more study, the Augur and I can use it to make a ritual for the soul.'),
      stop('Let the players ask questions and decide whether to pursue the work. They may instead seek the Mysterium Xarxes. This is an available path, not a transformation already performed.'),
      b('handout', {title:'The False Dragonborn — established requirements and costs', text:'The ritual requires Mehrunes’ Razor, a Lorkhan-touched site and a defining aspect of self named aloud and renounced. The Augur and GEAR must synthesize their method using a little more data; the Mysterium Xarxes is another way to obtain the ritual.\n\nA completed forgery can absorb dragon souls and learn Shouts. The established costs are −2 maximum HP, −2 maximum FP, −2 Persuasion TN, +2 Intimidation TN, and Restoration healing deals 1 irreducible damage instead of healing. The named sacrifice is lost. Each Shout uses a Major, costs 0 FP and is followed by a roll on the Soul Dissonance table. Explain the terms before anyone commits.'}),
      dissonance,
      jump('Return to aftermath', 'aftermath')
    ];
  }
  if (key === 'altar') s.blocks.unshift(alert('SUCCESS ONLY: array neutralized, fighting over, Talon not traded to Hircine. If ritual completed, skip this scene. The images below are offers, not PC actions.'));
  if (key === 'greybeards') s.blocks.unshift(alert('SUCCESS ONLY: use after actual shutdown, not after completion. Do not declare the masters dead on the failure branch; their condition remains to be learned.'));
  if (key === 'greybeards') for (const block of s.blocks) if (block.kind === 'card' && Array.isArray(block.items)) block.items = block.items.map((item:string) => item.replace('One AP each for completing FireB, once.', 'Two AP each total: 1 for the defeated troll and 1 for stopping the ritual. Count each award once; subtract any AP already recorded.').replace('GEAR knowledge only if earned;', 'The Augur’s recording unlocks the False Dragonborn route either way; further data and synthesis remain;'));
  if (key === 'hircine') s.blocks.unshift(alert('Give the ENTIRE price and all offered effects BEFORE asking for consent. Do not hide terms in a closed acceptance button. Read both acceptance notes aloud in plain language before she decides.'));
  m.scenes.push(s);
}

const oldClose = oldScene('bleeding-return:close');
const largeStory = oldClose.blocks.filter((x: any) => x.kind === 'card');
m.scenes.push(makeScene('close', '16 — Esbern, the promises and the road', 'Close on actual results and player intentions. Do not force the next adventure.', [
  note('Stage this when they actually reach Esbern at the bronze doors. If he has moved through play, use that position. Success and failure both reach this conversation if survivors get out.'),
  read('Esbern stands beside his notes at the bronze doors. He looks toward the undercroft, then counts the people coming back.'),
  say('ESBERN', 'What happened in there?'),
  stop('Let the players report it. If a PC died, give their player room. Do not interrupt a farewell to deliver a hook.'),
  say('ESBERN', 'I still need the Dragonstone. Without that map, I’m guessing at graves.'),
  note('Bleak Falls remains a continuing story objective, not a newly expiring emergency. His request does not move the party. Burial, rest, companion research and other urgent obligations remain real choices.'),
  ...largeStory,
  b('list', {title: 'SAVE THE ACTUAL ENDING', items: [
    'Ritual: disrupted / completed / still active at voluntary stop; final shared HP and elapsed full cycles. No claim that the combat ended merely because a transcript ended.',
    'Gaelen and Jasper: alive/dead/escaped/captured; actual keeper survivors; actual deaths and rescues. No automatic return of a dead NPC.',
    'Each sheet: current HP/FP, needles, paralysis and other conditions, spent powers/absorptions/potions, active substances, actual aging. Use the existing save/export; do not press Reset encounter.',
    'Varon: permanent cure, 3 total Minors, Stage 0/practice earned, stay/leave/open and how the company treated him. Nora: working holder, Augur contact, observed findings, next research promise; no invented parent rescue.',
    'False Dragonborn route unlocked by the Augur’s recording in either outcome; record remaining data and synthesis work, or the Mysterium Xarxes route. Saijah: altar dedication/trade only if actually chosen. AP total per player: 1 on failure (troll), 2 on success (troll + stopped ritual). Count each award once and subtract AP already recorded; collected loot only.',
    'Mable/Balthazar/Mila and all companions accounted for. Burial promise, rest location, player-chosen next intention. New prep is not entered as played canon.'
  ]}),
  stop('Ask each player for a final action or next-session intention. End once those actions and the actual saves are recorded. The campaign continues beyond this ritual.'),
  b('exit', {description: 'End tonight. Preserve the outcome and prepare the destination they actually chose.'})
], 'resolution'));

// Add the completion-only reward and consequences after building the existing
// scenes so existing combat and ledger block identifiers do not move.
const fracture = makeScene('fractured-time', '07C — Completion: the shards and broken time', 'Use only after the ritual completes. The reward and the global consequence both endure.', [
  alert('FAILURE ONLY: the array completed. Temporal flow across Tamriel is broken. The same world consequence follows fighting, withdrawal, surrender or negotiation. The ritual is not weakened by damage short of shutdown.'),
  read('The light inside the obsidian shifts. For a moment, a crack crosses the surface of one shard. It closes, then opens again.'),
  note('There are five usable fragments, enough for the five players, distributed across the array. They must actually be recovered when accessible; do not put one in a character’s possession without their action. If the party leaves the chamber, the pieces remain at the array until events establish otherwise. The fragments are permanent items; record who has each.'),
  stop('Let the party decide whether to examine or recover the shards. If the Augur or GEAR can actually examine them, they can explain the ability. Give the complete rules before anyone commits HP.'),
  b('handout', {title:'Dawn Obsidian — personal Tempo', text:[
    'A character carrying one empowered shard can choose their own personal Tempo anywhere, at the start of each turn. Choose once for that turn; this replaces the weather’s action-economy result for that bearer. The shard does not protect anyone else or make the bearer immune to other temporal effects.',
    '1×: 1 Major and 1 Minor; no HP cost. 2×: 2 Majors and 2 Minors; pay 10 irreducible HP. 3×: 3 Majors and 3 Minors; pay 20 irreducible HP and take −4 to all rolls that turn. 4×: 4 Majors and 4 Minors; pay 30 irreducible HP and take −6 to all rolls that turn; lose the next Major.',
    'Pay before acting. The HP cost cannot be reduced and cannot reduce you to 0 HP. Bonus Actions, Reactions and Free Actions do not multiply. After choosing 4×, your next turn is capped at 2×. Extra turns do not create extra ritual pulses. Conditions and actual action restrictions still apply.',
    'Each shard serves its current bearer. A shard grants no extra HP and no immunity to aging, injury, or the consequences of broken time.'
  ].join('\n\n')}),
  note('These are the Jasper-scale prices discussed for the reward; the highest levels may be unaffordable at current HP. Higher HP later can make them possible. No additional charge, attunement quest or per-adventure limit is established.'),
  card('Across Tamriel — GM guidance', [
    'Time breaks down across Tamriel as soon as the ritual completes; effects are uneven across places and people. The mountain’s existing distortions were the warning, not the limit of the new condition.',
    'Show effects through travel, food and medicine, separated loved ones, messengers and orders arriving out of sequence. Let people investigate and react. Keep the Dragon Cult, Dagon and other threats distinct; broken time can disrupt their existing plans without making them allies.',
    'The shards control the bearer’s combat Tempo. They do not automatically synchronize the group, prevent aging, repair the Tower or erase other temporal effects. Do not impose new aging rolls or numerical penalties without an established rule.',
    'The exact timing of wider manifestations and the Greybeards’ condition remain GM decisions. The campaign continues; do not narrate the end of Tamriel, automatic deaths or a fixed immediate global schedule.'
  ]),
  choices('What the party actually does', [
    option('They reach Esbern at the bronze doors', [read('Esbern stands by the bronze doors with his notes open. He looks up as you approach.'), say('ESBERN', 'How long were you in there?'), stop('Let the party answer. Esbern experienced a different interval from theirs. Choose and record his elapsed time when this scene is run; the exact number has not been established. If he moved or cannot be here, use his actual position and condition.')]),
    option('They reach the den and Mable’s remains', [note('Mable and Balthazar remain where events placed them. Let the players check the preserved remains and animal and decide how to honor their burial promise. Do not add a surprise aging roll or decide their condition without established play.')]),
    option('They reach Ivarstead and the people can be met', [read('The smell of warm bread reaches the common room. A plate on the counter holds a loaf with green mold across its cut face. Beside it, a second loaf is warm to the touch.'), say('INNKEEPER', 'Klimmek came back this morning.'), note('If Klimmek is present and the actual timeline permits, he says he has been back for days. Treat both accounts as what those people experienced; do not force the party to settle the discrepancy immediately. If a character is absent or events contradict this setup, adapt the same local time discrepancy to people actually present.'), stop('Let the players question them, inspect the food, help, or choose their next destination.')])
  ]),
  jump('After danger: people, evidence and choices', 'aftermath'), jump('Return to Esbern and the road', 'close')
], 'resolution');
m.scenes.push(fracture);
for (const key of ['completion','aftermath','close']) {
  const scene = m.scenes.find((x:any) => x.id === `${prefix}:${key}`);
  scene.blocks.push(jump('Completed ritual only: obsidian reward and broken time', 'fractured-time'));
}

// Append the final preparation after the original block construction. Existing
// ledger/control IDs are deliberately retained; new speeches do not delay pulses.
const scene = (key:string) => m.scenes.find((s:any) => s.id === `${prefix}:${key}`);
const turnGuard = 'One opportunity on Gaelen’s real turn, in the order that fits the table. Use each once, only while he and the addressed companion are present and able to respond. Pause for PCs. This is not an extra turn, a loyalty test, or a prerequisite to either ending. If the array ends early, follow the earned result instead of finishing the speeches.';
m.scenes.push(makeScene('bjorn-turn', '06A — Gaelen’s turn: Bjorn', 'Loss, Mila, and the people he is protecting now.', [
  alert(turnGuard),
  read('Gaelen turns toward Bjorn.'),
  note('Address Bjorn where he actually stands. Gaelen can see his care for Mila; he cannot know Bjorn’s undisclosed marriage or name Mable unless told of her. Delivery: an offer made to a grieving man, not a diagnosis of his entire life.'),
  say('GAELEN', 'You’ve lost people. I can see how carefully you watch her. I want a world where you don’t have to lose anyone else.'),
  say('BJORN', 'What happens to her? When your world comes?'),
  stop('Let a player answer or interrupt. Bjorn means Mila’s own self and memories. If that question remains unanswered, continue below; do not require the players to ask the exact question again.'),
  say('GAELEN', 'I don’t know what she will remember. I can’t promise she will remain as she is.'),
  say('BJORN', 'Then I can’t let you make that choice for her.'),
  stop('Give the players the next words or actions. Bjorn remains with the Lanterns. Gaelen hears the objection; his uncertainty is real. If asked why he continues: “I see what people endure here. I believe we can make something better.” He cannot promise continuity to win the argument.'),
  jump('Return to the current turn and clock', 'combat')
], 'conversation'));
m.scenes.push(makeScene('mila-turn', '06B — Gaelen’s turn: Mila', 'Her questions concern the people she loves.', [
  alert(turnGuard),
  read('Mila looks from Gaelen to the person beside her.'),
  note('Mila asks a trusted person actually beside her first. Mable’s death and her own aging are known; her mother’s private history is not material for Gaelen to reveal. If Bjorn’s exchange already answered memory, start with her care question rather than replaying the same uncertainty.'),
  say('MILA', 'Does Mable come with us?'),
  stop('Let the person she addresses answer. If Gaelen is asked, he says: “I don’t know what remains of us afterward.” No fabricated reunion, guarantee that Mable returns, or parental rescue.'),
  say('MILA', 'Do we remember? Who takes care of us?'),
  stop('Let the players answer. If they turn the question to Gaelen, or leave it with him, use his answer below. They can address her fear without solving the metaphysics.'),
  say('GAELEN', 'I want everyone to be free of pain. I don’t know what caring for one another will look like afterward.'),
  say('MILA', 'I want to remember them.'),
  stop('Give the room back to the players. Mila remains with the Lanterns. She is asking for people and memories, not conducting a philosophy debate. If a previous answer changes her next question, follow that answer rather than reading through it.'),
  jump('Return to the current turn and clock', 'combat')
], 'conversation'));
m.scenes.push(makeScene('ylva-turn', '06C — Gaelen’s turn: Ylva', 'The hunt, judgment, and Alfonso’s acceptance.', [
  alert(turnGuard),
  note('Check her actual form. She was fighting as a werewolf. Spoken lines require established speech or her own legal return to a speaking form. Do not grant wolf speech, shift her for a speech, or delay the ritual. The nonverbal branch below works if she stays transformed.'),
  say('GAELEN', 'Rules are the bars, hunter. I am unbending them.'),
  choices('Ylva’s actual ability to answer', [
    option('She can speak in her present form', [
      say('YLVA', 'The rules are what make the hunt HOLY. Prey runs, hunter chases, the fastest wins—that is the whole church. You are not freeing anything. You are pissing on the game.'),
      stop('Let Alfonso and the others answer. Her objection belongs to her existing faith; it is not a new bargain with Hircine.'),
      note('If judgment or her expulsion is actually raised, use the personal answer; otherwise do not tack on a second argument.'),
      say('YLVA', 'Alfonso knows what I am. He stays. You’re looking at the whole world and deciding it isn’t good enough.'),
      stop('Give Alfonso the next words if he wants them. Ylva’s acceptance of herself and the party’s acceptance of her remain settled.')
    ]),
    option('She remains a werewolf without established speech', [
      read('Ylva turns her head toward Alfonso, then faces Gaelen again. Her lips lift from her teeth.'),
      stop('Give Alfonso or another present player the floor. Use her actual controller’s next legal action; the gesture grants no movement, attack or new power. If nobody answers, let her refusal stand and continue the turn. Save the spoken argument for a real speaking opportunity, if one occurs.')
    ])
  ]),
  note('Gaelen’s answer if needed: “I want to end the suffering. I know there are things here you love.” He does not belittle her faith or demand that Alfonso reject her. This moment does not resolve her later Hircine reckoning.'),
  jump('Return to the current turn and clock', 'combat')
], 'conversation'));
const companionLinks = () => [jump('Gaelen’s turn: Bjorn — loss and Mila', 'bjorn-turn'), jump('Gaelen’s turn: Mila — memory and care', 'mila-turn'), jump('Gaelen’s turn: Ylva — the hunt and acceptance', 'ylva-turn')];
scene('combat').blocks.splice(2,0,
  alert('GAELEN’S THREE REMAINING TURN OPPORTUNITIES: Bjorn, Mila, Ylva. Choose their order; use each once. These happen DURING initiative, not in the aftermath. Resolve his existing incapacity and any player interruption. An early shutdown ends the circuit.'),
  ...companionLinks(),
  note('Before Varon’s next legal turn, tell his controller: he has THREE TOTAL Minor Actions now, subject to conditions and Tempo. Let the controller use his new ease in actual movement/actions; no scripted rescue or guaranteed attack. Shape-changing mastery still requires learning.')
);
scene('gaelen').blocks[1].text = 'Varon’s cure and Nora’s contact already happened. The three remaining companion exchanges are Bjorn, Mila and Ylva, one per available Gaelen turn, not a replay of earlier offers. He never asks anyone to repay his help. An earned ending interrupts preparation.';
scene('gaelen').blocks.push(...companionLinks());

// Spoken closing responses precede the previously prepared counterable exits.
const shutdownState = scene('shutdown').blocks.find((b:any) => b.kind === 'choices');
shutdownState.options[0].blocks.unshift(
  read('Gaelen lowers his hand from the anchor. He looks along the broken channels.'),
  say('GAELEN', 'All right.'),
  stop('Hear the players. He accepts that they have stopped him; he does not pretend to agree with their judgment or demand another debate. If they let him leave, continue the departure attempt. If they restrain or attack him, use their real actions first. No protected final speech.')
);
const completedState = scene('completion').blocks.find((b:any) => b.kind === 'choices');
completedState.options[0].blocks.unshift(
  read('Gaelen lets out a breath. His shoulders lower.'),
  say('GAELEN', 'Jasper. Let them go.'),
  stop('Jasper’s player answers for Jasper. This is a request, not a compulsory surrender or end to combat.'),
  say('GAELEN', 'If anyone needs help, I can stay.'),
  stop('Give the Lanterns the choice to accept, refuse, attack or ask questions. If they accept, ask whom he may approach and what they need. Use only his remaining resources and established healing; no full-party refill, resurrection or claim he can fix broken time. Resolve offered help before a voluntary departure. If nobody wants him to stay, proceed to the actual departure attempt.')
);
// The offer can defer departure; the existing exit remains only an attempt.
completedState.options[0].blocks.splice(5,0,note('Read the departure below only when he actually attempts to leave, after accepted care or the party’s refusal. If restrained, keep him present and resolve those restraints first.'));

// The reward is visible and fully explained without guessing the right question.
fracture.blocks.splice(2,0,read('Five fragments lie along the open channels. Dust beside them rises and falls in repeated trails. Light catches each black edge several times as it turns on the stone.'));
const rewardStop = fracture.blocks.find((b:any) => b.kind === 'stop');
rewardStop.text = 'Tell the table now: these are five recoverable permanent Tempo shards, one for each player. Read the full handout below before anyone spends HP; access to the rule does not require a check or the right question. Players still choose whether to retrieve and carry them. If danger remains, retrieval uses their actual legal actions. The visible dust is a clue, not general temporal immunity.';
fracture.blocks.splice(fracture.blocks.indexOf(rewardStop)+1,0,
  choices('A safe first demonstration, if they choose to handle one', [
    option('A character retrieves and carries a shard', [
      note('Offer a free 1× trial at that bearer’s next turn. Ask whether they choose it; never charge 10/20/30 HP to demonstrate the reward. The test uses their actual chosen action and existing injuries.'),
      read('The dust beside the channel repeats its fall.'),
      stop('Let the bearer choose a legal action at the stated 1× economy. Other characters keep their actual Tempo. Give the remaining costs and limits from the handout before any higher setting.')
    ]),
    option('They leave the fragments where they are', [note('Record the location. They remain recoverable unless later events change that. Do not place them secretly in inventories or force a return trip now.')])
  ])
);
const fractureChoices = fracture.blocks.find((b:any) => b.kind === 'choices' && b.prompt === 'What the party actually does');
fractureChoices.options[0].blocks = [jump('At their actual reunion: Esbern’s report and time discrepancy', 'close')];
const close = scene('close');
close.blocks.splice(2,0,
  choices('At this first actual reunion with Esbern', [
    option('The ritual completed', [
      say('ESBERN', 'How long were you in there?'),
      stop('Let the party answer before giving his interval. This occurs once, at the first reunion; skip it if already played from this page.'),
      say('ESBERN', 'An hour passed here after that last note. I counted the pages. I thought you were coming up the stairs.'),
      note('NEW PREP: one hour elapsed for Esbern after the completion pulse, against the party’s actual shorter extraction if that is what happened. It adds to, rather than replaces, his prior wait. If they deliberately spent an hour or more before returning, do not assert a discrepancy this evidence cannot establish; his hour is simply his report. The other prepared manifestations can show broken time. The pages are his ongoing notes, not a new cipher or hidden lead. No HP/FP, aging or cooldown reset is granted by his elapsed hour.'),
      stop('Let them compare accounts, inspect the notes, check the stairs or ask him to accompany them. He knows what he heard and counted; he cannot already report a surveyed continent-wide chronology.')
    ]),
    option('The array was shut down', [note('Use his ordinary report below. No new post-completion discrepancy is added to the successful branch.')])
  ])
);

m.scenes.push(makeScene('greybeards-completion', '15B — Completion: High Hrothgar remains', 'Only if the party actually returns to the monastery. No evacuation.', [
  alert('The Greybeards remain at High Hrothgar. Paarthurnax remains on the Throat; do not relocate, kill or prematurely reveal him. This is a new prepared response to completion, not a record that the party visited. Preserve any different condition actually established through play.'),
  read('Voices carry through the open inner door. The masters kneel facing the stone, speaking in measured turns. Dust lifts from a seam in the floor. At the next word it settles.', 'Arngeir braces one hand against the floor and rises. The others continue.'),
  note('GM TRUTH: their Thu’um reshapes reality. They are actively resisting the Tower’s fall here, maintaining the monastery and their place on the mountain against the disorder. This is why they can remain. Their work does not undo the completed corruption or repair time across Tamriel. Keep the Voice directed into that work, not a casual greeting shouted at visitors. Do not invent Shout names, a new player-usable containment spell, automatic immunity, or an extra countdown.'),
  say('ARNGEIR', 'Tell me what happened below.'),
  stop('Hear the party’s account. If this is their first reunion with these witnesses, let them report the outcome rather than having Arngeir know who did what.'),
  say('ARNGEIR', 'We are holding this place together. The words must continue.'),
  stop('Give the players their next action: seek aid, ask about the mountain, accuse him, rest, or leave. He does not demand that they defend their choices to earn basic conversation.'),
  choices('Questions and practical requests', [
    option('They ask the masters to evacuate', [say('ARNGEIR', 'Our Voices can resist it here. We will remain.'), note('They are the people equipped to resist a Tower’s fall, not helpless evacuees. No evacuation quest, substitute monastery, transport of Paarthurnax or new mechanical containment ritual. Their continued work preserves High Hrothgar and the later summit route.')]),
    option('They ask whether it can be repaired', [say('ARNGEIR', 'We can resist what it is doing. Tell me what you saw when it changed.'), stop('Their observations matter. Resistance and local stability are real; they are not a claim that the Tower is repaired. He can hear and preserve the report; no instant global cure, free Word, or unresearched repair quest is invented tonight.')]),
    option('They need somewhere to tend the wounded', [say('ARNGEIR', 'Bring them inside.'), note('Ordinary shelter and a place to use their actual supplies. No victory bow, ceremonial Way-of-the-Voice admission, free scholar reward, automatic healing or resource reset. Use rest only if they actually take it under the existing rules.')])
  ]),
  jump('Return to companions and belongings', 'aftermath'), jump('Esbern and the chosen road', 'close')
], 'conversation'));
for (const key of ['completion','fractured-time','aftermath','close']) scene(key).blocks.push(jump('Completed ritual only: return to High Hrothgar', 'greybeards-completion'));
const consequence = scene('completion').blocks.find((b:any) => b.kind === 'list');
consequence.items[2] = 'The wider Unmaking accelerates. The Greybeards actively resist the Tower’s fall through reality-shaping Thu’um, maintaining High Hrothgar rather than evacuating. Paarthurnax remains on the Throat. Their immediate encounter is prepared in15B if the party visits. This local resistance does not reverse the ritual or repair Tamriel. No automatic death report or success-only sanctuary/scholarship reward.';
const across = fracture.blocks.find((b:any) => b.kind === 'card');
across.items[3] = 'Wider effects emerge through people and places actually encountered. High Hrothgar and its residents remain available in scene15B; the summit and later campaign route remain intact. Do not narrate the end of Tamriel, automatic deaths or a fixed immediate global schedule.';
scene('greybeards').blocks[0].text = 'SUCCESS ONLY: actual shutdown. After completion use15B instead. The Greybeards stay at High Hrothgar in either outcome; use only the reward earned.';
scene('aftermath').blocks.splice(2,0,b('list',{title:'TELL THE PLAYERS THEIR AP AWARD',items:['The troll awards 1 AP per player in either outcome. Stopping the ritual awards 1 additional AP per player. Total: 1 AP on failure, 2 AP on success. Count each award once; if the troll AP is already recorded, add only the outstanding ritual AP.']}));

completeAftermath(m,{makeScene,prefix});

// All runtime IDs are new. No old encounter/control is adopted or overwritten.
const oldTargets: Record<string,string> = {
  'bleeding-return:combat':'combat', 'bleeding-return:aftermath':'aftermath', 'bleeding-return:close':'close',
  'bleeding-return:greybeards':'greybeards', 'bleeding-return:gear-reward':'gear-reward',
  'bleeding-return:hircine':'hircine', 'varon-free-form:cure':'varon', 'varon-free-form:aftermath':'varon'
};
function namespace(o: any): void {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o)) { o.forEach(namespace); return; }
  if (typeof o.id === 'string' && !o.id.startsWith(prefix)) o.id = `${prefix}:legacy:${o.id}`;
  if (o.targetSceneId && oldTargets[o.targetSceneId]) o.targetSceneId = `${prefix}:${oldTargets[o.targetSceneId]}`;
  Object.values(o).forEach(namespace);
}
namespace(m.scenes);
m.scenes.forEach((s: any) => { s.moduleId = moduleId; s.schemaVersion = 2; });
// Route dedicated altar/GEAR aftermath navigation back to the care hub rather
// than silently invoking the success-only Greybeards on a failed ritual.
for (const key of ['altar','gear-reward']) {
  const s = m.scenes.find((x: any) => x.id === `${prefix}:${key}`);
  for (const x of s.blocks) if (x.kind === 'exit') {
    x.description = 'Return to aftermath; choose the earned outcome'; x.targetSceneId = `${prefix}:aftermath`;
  }
}
// Legacy close cards contain historical state, not new instructions to replay.
for (const x of largeStory) x.items = x.items.map((text: string) => text.replace('TONIGHT CLOSES FIRE B:', 'TONIGHT CLOSES THIS RITUAL:').replace('GEAR’s earned officiant competence opens the existing False Dragonborn route;', 'The Augur’s recording unlocks the False Dragonborn route in either outcome; GEAR and the Augur still need a little more data and synthesis, or the party can pursue the Mysterium Xarxes;'));

const all: any[] = [];
for (const s of m.scenes) walkBlocks(s.blocks, (x: any) => all.push(x));
const ids = new Set(m.scenes.map((s: any) => s.id));
assert.equal(new Set(all.map(x => x.id)).size, all.length, 'Unique block ids');
for (const x of all) if (x.kind === 'exit' && x.targetSceneId) assert(ids.has(x.targetSceneId), `Broken jump ${x.targetSceneId}`);
assert.deepEqual(m.scenes[0].blocks[0].items, address, 'Verbatim opening address');
assert.equal(address.length,19);
assert(m.scenes.every((s: any) => s.enemies.length === 0), 'No fresh deployments');
assert.equal(combat.trackers.length,0,'No invented maximum or five separate bars');
const serialized = JSON.stringify(m);
// Search human-facing text, not generated block IDs (b239 is a valid ID).
const visible = all.flatMap(x => [x.text,x.line,x.title,x.description,...(x.paragraphs ?? []),...(x.items ?? [])]).filter(x => typeof x === 'string').join('\n');
for (const stale of ['239','three decisions before play','N1 — Nora: the contact','Use V1 outcome fields','each unopposed round advances','During active opposition, the fight decides']) assert(!visible.includes(stale), `Stale instruction: ${stale}`);
assert(visible.includes('Total: 1 AP on failure, 2 AP on success.'), 'Explicit corrected AP award');
assert(scene('greybeards-completion').blocks.some((x:any) => x.kind === 'gmNote' && x.text.includes('actively resisting')), 'Greybeards actively resist with the Voice');
for (const key of ['bjorn-turn','mila-turn','ylva-turn']) assert(scene('combat').blocks.some((x:any) => x.kind === 'exit' && x.targetSceneId === `${prefix}:${key}`), `Direct live-turn link: ${key}`);
const warnings = lintModuleV2(m);
assert.deepEqual(warnings, [], 'Native module linter');
// Boundary model: action resolution beats the final pulse. Extra turns are
// deliberately not represented as a clock transition.
function pulse(pool: number, remaining: number) { return pool <= 0 ? {state:'stopped',remaining} : remaining === 1 ? {state:'completed',remaining:0} : {state:'active',remaining:remaining-1}; }
assert.equal(pulse(0,1).state,'stopped');
assert.equal(pulse(1,1).state,'completed');
assert.equal(pulse(75,3).remaining,2);
assert.equal(pulse(175,2).remaining,1);
const stem = 'The Bleeding Stair - Final Three Rounds';
const data = '/* Generated content only: build_final_three_rounds.ts. Prior editions remain in the campaign archive. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(m,null,2) + ';\n';
writeFileSync(resolve(dir, `${stem}.module.json`), JSON.stringify(m,null,2)+'\n');
writeFileSync(resolve(dir, `${stem}.data.ts`), data);
const report = {built:new Date().toISOString(),module:m.name,scenes:m.scenes.length,blocks:all.length,warnings,
  checked:['Verbatim 19-bullet address first','Fresh edition / old saves untouched / existing ledger IDs retained','No deployment/reset','All native jumps resolve','Native linter clean','No stale 239 or unopposed-only clock','Final-action zero precedes final pulse','Played Varon/Nora beats not replayed','Bjorn/Mila/Ylva directly linked from combat','Greybeards actively resist using reality-shaping Voice','Troll AP1 either way; shutdown adds1; total failure1/success2'],
  limits:['175 is GM recollection, not recovered arithmetic','Actual sheet resources/positions and paralysis cast boundary require table confirmation','Clock implementation is explicitly new tonight: independent final pulses unless shared-zero shutdown','Browser and full app typecheck recorded separately']};
writeFileSync(resolve(dir, `${stem}.validation.json`),JSON.stringify(report,null,2)+'\n');
if (process.argv.includes('--install')) writeFileSync('C:/Users/fbrown/skyrim-codex/src/data/bleedingStairReturn.ts', data);
console.log(JSON.stringify(report,null,2));
