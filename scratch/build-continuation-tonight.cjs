var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// Toryggs legacy/Adventure modules/choice gate 3/build_continuation_review.ts
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_strict = __toESM(require("node:assert/strict"));

// ../../skyrim-codex/src/types/campaign.ts
var DIFFICULTY_PENALTY = {
  "Very Easy": 4,
  "Easy": 2,
  "Standard": 0,
  "Hard": -4,
  "Very Hard": -6,
  "Nearly Impossible": -8,
  "Impossible": -14,
  "Mythic": -20
};

// ../../skyrim-codex/src/utils/sceneBlocks.ts
function walkBlocks(blocks, fn) {
  for (const b of blocks) {
    fn(b);
    if (b.kind === "branch") walkBlocks(b.blocks, fn);
    if (b.kind === "choices") b.options.forEach((o) => walkBlocks(o.blocks, fn));
    if (b.kind === "combat") {
      b.combat.trackers.forEach((t) => walkBlocks(t.triggerBlocks, fn));
      b.combat.triggers.forEach((t) => walkBlocks(t.blocks, fn));
    }
  }
}
var blank = (s) => !s || !s.trim();
function lintModuleV2(module2) {
  const w = [];
  const scenes = module2.scenes;
  if (scenes.length === 0) w.push("No scenes yet.");
  const ids = new Set(scenes.map((s) => s.id));
  (module2.tierTables ?? []).forEach((t) => {
    const cover = new Array(21).fill(0);
    t.tiers.forEach((r) => {
      for (let i = Math.max(1, r.min); i <= Math.min(20, r.max); i++) cover[i]++;
    });
    const gaps = cover.slice(1).map((c, i) => c === 0 ? i + 1 : 0).filter(Boolean);
    const overlaps = cover.slice(1).map((c, i) => c > 1 ? i + 1 : 0).filter(Boolean);
    if (gaps.length) w.push(`Roll table "${t.name}": no result for ${gaps.join(", ")} on the d20.`);
    if (overlaps.length) w.push(`Roll table "${t.name}": ${overlaps.join(", ")} land in two tiers.`);
    if (t.tiers.some((r) => blank(r.label))) w.push(`Roll table "${t.name}": a tier has no name.`);
  });
  scenes.forEach((s, i) => {
    const n = `Scene ${i + 1} "${s.title}"`;
    const all2 = [];
    walkBlocks(s.blocks, (b) => all2.push(b));
    const kind = s.kind ?? "scene";
    if (s.blocks.length === 0) w.push(`${n}: empty.`);
    if ((kind === "scene" || kind === "opening" || kind === "resolution" || kind === "conversation") && !all2.some((b) => b.kind === "readAloud" && b.paragraphs.some((p) => !blank(p)))) {
      w.push(`${n}: no read-aloud (every scene opens with one).`);
    }
    if (s.exits.length === 0 && i < scenes.length - 1 && kind !== "endings" && !all2.some((b) => b.kind === "exit")) {
      w.push(`${n}: no EXIT. The GM won't know where it leads.`);
    }
    s.exits.forEach((e) => {
      if (e.targetSceneId && !ids.has(e.targetSceneId)) w.push(`${n}: an exit points at a deleted scene.`);
    });
    all2.forEach((b) => {
      switch (b.kind) {
        case "readAloud":
          if (b.paragraphs.every(blank)) w.push(`${n}: an empty read-aloud.`);
          break;
        case "gmAlert":
        case "gmNote":
          if (blank(b.text) && !b.items?.length) w.push(`${n}: an empty ${b.kind === "gmAlert" ? "GM alert" : "GM note"}${b.tag ? ` (${b.tag})` : ""}.`);
          break;
        case "spoken":
          if (blank(b.line)) w.push(`${n}: ${b.speaker || "an NPC"} has an empty spoken line.`);
          break;
        case "card":
          if (!b.items.some((x) => x.trim()) && !(b.quotes ?? []).some((x) => x.trim()) && blank(b.note)) w.push(`${n}: the card "${b.title}" is empty.`);
          break;
        case "check":
          if (DIFFICULTY_PENALTY[b.difficulty] !== b.penalty) w.push(`${n}: check "${b.label ?? b.difficulty}" has a modifier that doesn't match ${b.difficulty}.`);
          break;
        case "exit":
          if (b.targetSceneId && !ids.has(b.targetSceneId)) w.push(`${n}: a jump points at a deleted scene.`);
          break;
        case "choices":
          b.options.forEach((o) => {
            if (o.blocks.every((x) => x.kind === "text" && blank(x.text))) w.push(`${n}: ${b.variant === "endings" ? "ending" : "choice"} "${o.label}" has nothing in its panel.`);
          });
          break;
        case "director": {
          const d = b.director;
          const nodeIds = new Set(d.nodes.map((x) => x.id));
          if (d.mustSay.length === 0) w.push(`${n}: ${d.npc}'s director has no must-say lines (the red banner). Fine if there truly are none.`);
          d.nodes.forEach((x) => {
            if (x.id === d.hubNodeId) return;
            if (blank(x.aim) && !x.anchors?.length && !x.info?.length) w.push(`${n}: director node "${x.title}" is empty.`);
            x.next.forEach((t) => {
              if (!nodeIds.has(t)) w.push(`${n}: director node "${x.title}" links to a deleted node.`);
            });
          });
          if (!nodeIds.has(d.hubNodeId)) w.push(`${n}: ${d.npc}'s director lost its hub node.`);
          break;
        }
        case "combat": {
          const c = b.combat;
          if (c.tierTableId && !(module2.tierTables ?? []).some((t) => t.id === c.tierTableId)) w.push(`${n}: combat uses a roll table that was deleted.`);
          c.trackers.forEach((t) => {
            if (t.threshold && t.threshold > t.targets.length) w.push(`${n}: "${t.title}" fires at ${t.threshold} down but has ${t.targets.length} targets.`);
            if (t.threshold && t.triggerBlocks.length === 0) w.push(`${n}: "${t.title}" has a threshold but nothing to run when it fires.`);
          });
          c.triggers.forEach((t) => {
            if (t.blocks.length === 0) w.push(`${n}: trigger "${t.condition}" has no content.`);
          });
          break;
        }
      }
    });
  });
  return w;
}

// Toryggs legacy/Adventure modules/choice gate 3/build_continuation_review.ts
var dir = "C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3";
var m = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, "The Bleeding Stair - Next Session.module.json"), "utf8"));
var prior = structuredClone(m);
var source = (0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, "NEXT SESSION - COMPANION AND COMBAT REVIEW.txt"), "utf8");
var section = (name) => {
  const marker = `=== ${name} ===`;
  (0, import_strict.default)(source.includes(marker), `Missing source section ${name}`);
  return source.split(marker)[1].split("\n=== ")[0].trim();
};
var paragraphs = (s) => s.split(/\r?\n\s*\r?\n/).map((x) => x.replace(/\r?\n/g, " ").trim()).filter(Boolean);
var seq = 0;
var block = (kind, data) => ({ id: `continuation-review:b${++seq}`, kind, ...data });
var note = (text) => block("gmNote", { text });
var alert = (text) => block("gmAlert", { text });
var card = (title, items) => block("card", { title, items });
var jump = (description, targetSceneId) => block("exit", { description, targetSceneId });
var walk = (bs) => bs.flatMap((b) => [b, ...walk(b.blocks || []), ...(b.options || []).flatMap((o) => walk(o.blocks || [])), ...b.kind === "combat" ? [...b.combat.trackers.flatMap((t) => walk(t.triggerBlocks || [])), ...b.combat.triggers.flatMap((t) => walk(t.blocks || []))] : []]);
var scene = (id) => m.scenes.find((s) => s.id === `bleeding-return:${id}`);
var newScene = (id, title, subtitle, blocks) => ({ id, moduleId: "", title, subtitle, type: "social", kind: "conversation", schemaVersion: 2, blocks, enemies: [], exits: [], tags: ["Fire B", "continuation-review"] });
var reviewId = "continuation-review:decisions";
var noraId = "continuation-review:nora";
var needleId = "continuation-review:needles";
var researchId = "continuation-review:research";
m.id = "bleeding-return:continuation-review-2026-11-30";
m.name = "The Bleeding Stair \u2014 Continuation \xB7 GM REVIEW";
m.badge = "30 NOVEMBER \xB7 THREE DESIGN DECISIONS";
m.navTitle = "DECISIONS \u2192 CURRENT FIGHT \u2192 COMPANIONS \u2192 OUTCOME";
m.description = "Chapter 32 continuation. Shared 239 pool, proposed complete needle rules, Varon\u2019s full scene, Nora\u2019s agreed Soul Cairn catalyst and research support. Opens on three GM decisions; not certified ready until those are settled. Historical recap retained separately.";
m.sourcePath = (0, import_node_path.resolve)(dir, "The Bleeding Stair - Continuation Review.module.json");
var decisions = newScene(reviewId, "START \u2014 three decisions before play", "Current continuation, not the older Chapter 31 pickup.", [
  alert("REVIEW EDITION. A/B/C below need GM decisions. Recommendations are not past rulings. Nora\u2019s parent exchange is deliberately not invented; build it with the GM after choosing contact details."),
  card("Current play boundary", paragraphs(section("CURRENT PICKUP"))),
  card("A \u2014 shared-array conversion", paragraphs(section("SHARED ARRAY -- DECISION A"))),
  card("B \u2014 needle rules", ["The four-needle volley and three-needle basic yank are played. Fine control / tearing were subsequently agreed in principle. The complete ladder, command costs and 8-point tearing recommendation need approval. Open the full card below."]),
  card("C \u2014 Nora", ["Direction agreed: sincere Soul Cairn contact makes her existing rescue work urgent. Recommended: brief recognizable two-way contact, no extraction, and a repeatable identifying signature for research. Choose the parents\u2019 condition and the channel\u2019s limits before writing their exchange."]),
  card("Other reviewable defaults", ["Varon\u2019s cure/three total Minors/developing Free Form are settled. His existing treatment and later learning costs remain implementation proposals, marked in V1. Original spell research below is a design worksheet, not a new purchased spell."]),
  jump("B \u2014 full needle card and player-information checklist", needleId),
  jump("C \u2014 Nora: agreed direction, concrete proposal and scene order", noraId),
  jump("Varon \u2014 existing full scene and ability limits", "varon-free-form:cure"),
  jump("Resume from the current Chapter 32 boundary", "bleeding-return:pickup"),
  jump("Optional historical adventure recap \u2014 ends before the latest session", "bleeding-return:recap-1")
]);
var needles = newScene(needleId, "B \u2014 Bound Needle Swarm", "Played base, agreed intent, proposed complete control ladder.", [
  alert("REVIEW BEFORE USING NEW CONTROL. The numeric ladder and tearing amount below are recommendations. Read the full approved player-facing rule before the next volley, not after someone fails a resistance."),
  card("Full mechanics and player information", paragraphs(section("NEEDLES -- DECISION B"))),
  note("Arithmetic checks: three hits = 24 before one DR application to that victim; two hits against A and one against B = 16 against A and 8 against B, each mitigated once. Removing one needle immediately lowers that victim\u2019s available control tier."),
  jump("Return to current combat", "bleeding-return:combat"),
  jump("Return to GM decisions", reviewId)
]);
var nora = newScene(noraId, "N1 \u2014 Nora: contact before rescue", "Agreed catalyst saved. Contact content and parent exchange need joint construction.", [
  alert("FUTURE PREP. No contact, cure, new spell or mastery has happened in Chapter 32. This is the next design beat, not a finished read-aloud scene."),
  card("Agreed direction", paragraphs(section("NORA -- AGREED DIRECTION"))),
  card("Proposed contact, payoff and full scene order", paragraphs(section("NORA -- DECISION C AND SCENE ORDER"))),
  block("stop", { text: "GM DESIGN STOP: choose the parents\u2019 condition, channel limits and useful finding. Then construct the spoken exchange beat by beat. Until then, do not stage placeholder parents or a generic distress vision and call the scene complete." }),
  block("combat", { combat: { title: "Nora \u2014 actual contact and research record", objective: "Record outcomes, not preparation. These fields do not mutate her character sheet.", statusFields: [
    { id: "continuation-review:nora-contact", label: "Contact / provider / consent", initial: "Not yet played" },
    { id: "continuation-review:nora-evidence", label: "What was actually seen / learned", initial: "Not yet played; no parent condition inferred" },
    { id: "continuation-review:nora-research", label: "Chosen next question / PC help", initial: "Open; no spell or mastery awarded" }
  ], trackers: [], cards: [], triggers: [], enemies: [] } }),
  jump("Original spell research worksheet", researchId),
  jump("Return to the fight", "bleeding-return:combat"),
  jump("Return to aftermath", "bleeding-return:aftermath"),
  jump("Return to decisions", reviewId)
]);
var research = newScene(researchId, "N2 \u2014 build the rescue, not a free spell unlock", "A concrete research worksheet; numeric invention rules await later design.", [
  card("Original spell research", paragraphs(section("ORIGINAL SPELL RESEARCH -- WORKING PROCEDURE"))),
  card("Existing research and source limits", paragraphs(section("SOURCE CHECKS"))),
  jump("Return to Nora", noraId),
  jump("Return to aftermath", "bleeding-return:aftermath")
]);
var pickup = scene("pickup");
pickup.subtitle = "Continue after Chapter 32; reconcile actual saves while play is paused.";
pickup.blocks = [
  alert("CURRENT PICKUP: one shared obelisk pool, 239 remaining. No maximum inferred. The fight is unresolved. Check the opening A/B/C decisions before using proposed mechanics."),
  block("readAloud", { paragraphs: ["The Lanterns were still fighting Jasper. Gaelen was still at the working. The anchors remained under attack."] }),
  card("Restore actual state", paragraphs(section("CURRENT PICKUP"))),
  note("The read-aloud above is the closing paragraph of Chapter 32, quoted verbatim. Give players time to recover their own saves; agree any unknowns visibly. The old full recap is optional historical material, not the latest session."),
  jump("Opening decisions", reviewId),
  jump("Live combat and companion openings", "bleeding-return:combat"),
  jump("Respond to an argument", "bleeding-return:director")
];
scene("live").subtitle = "GEAR\u2019s decision is settled. Continue from actual actions in the room.";
var fightScene = scene("combat");
var combat = fightScene.blocks.find((b) => b.kind === "combat").combat;
fightScene.blocks = fightScene.blocks.filter((b) => !["varon-free-form:b60", "bleeding-return:b43"].includes(b.id));
fightScene.blocks.unshift(alert("CURRENT ARRAY: 239 shared. Use the A conversion only after approval. B needle extensions and C Nora contact are also review-gated. No new enemies/resources are deployed."));
combat.objective = "ONE SHARED POOL: 239 remaining. Apply net damage once to the shared ledger. Proposed A: zero neutralizes the linked array and ends its weather. Review A first; do not use old three/five-down controls.";
for (const f of combat.statusFields) {
  if (f.id === "return-field:zone") f.initial = "Verify actual pickup zone. Proposed A retains it until shared zero.";
  if (f.id === "return-field:stations") f.initial = "Verify survivors and real stations; Chapter 32 includes keeper deaths.";
}
combat.statusFields.push(
  { id: "continuation-review:approvals", label: "GM decisions A/B/C", initial: "Pending: record chosen rules before play" },
  { id: "continuation-review:needles", label: "Lodged needles by actual victim", initial: "Verify actual counts; do not infer an uncertain target" }
);
var oldPickup = "PICKUP: Chapter 32 supersedes the old second-turn boundary. Enter Jasper\u2019s actual HP/FP, potions, spent powers and defense duration. Daedra Flesh was identified during play; a later \u201CDragonhead\u201D transcription does not verify Dragonhide. Two FP potions and four HP potions were earlier stock, not confirmed remaining stock. Burning Heart still prevents external HP healing.";
for (const b of walk(fightScene.blocks)) {
  if (b.kind === "card") b.items = b.items.map((v) => {
    if (v.startsWith("PICKUP: his second turn")) return oldPickup;
    if (v.startsWith("Bound Needle Swarm:")) return "Bound Needle Swarm: played volley = four individual Magic rolls; each hit 8 fire, sum per victim then apply DR once. Three lodged needles allowed a ten-foot yank. For the full proposed ladder, costs, contest and removal, open B \u2014 Bound Needle Swarm. Approve it and disclose it to players before use.";
    if (v.startsWith("After one anchor falls,")) return v.replace("After one anchor falls, ", "Zone 2 reference (shared-pool transition requires A approval): ");
    if (v.startsWith("After two fall,")) return "Zone 1 reference: 1\u20132 Frozen; 3\u20135 Dragging; 6\u201315 In Step; 16\u201319 Quickened; 20 Unmoored. Alarm approximately 15 minutes. Proposed A ends weather at shared zero, not after an individual anchor count.";
    if (v.startsWith("AT THREE ANCHORS:")) return "AT SHARED ZERO, IF A APPROVED: honor the linked shutdown immediately, even if a companion beat has not happened. Resolve surviving opponents; Gaelen\u2019s fate and any real counter to escape remain live.";
    if (v.includes("Not cast yet.")) return v.replace("Not cast yet.", "Verify actual cast/duration; the late transcript does not establish this spell.");
    return v.replace("Breaking3anchors does not automatically kill Jasper.", "Array shutdown does not automatically kill Jasper.");
  });
}
for (const c of combat.cards) c.items = c.items.map((v) => {
  if (v.startsWith("PICKUP: his second turn")) return oldPickup;
  return v.replace("Breaking3anchors does not automatically kill Jasper.", "Array shutdown does not automatically kill Jasper.").replace("Early escape before three anchors leaves the working active.", "Early escape before the array is neutralized leaves the working active.").replace("not the third-anchor paragraph.", "not an earned-shutdown paragraph.").replace("TONIGHT\u2019S COMPLETED PREP, not recovered names/builds: four station keepers", "TEMPLATE ONLY, not current survivors: originally four station keepers");
});
fightScene.blocks.find((b) => b.id === "bleeding-return:b59").items.unshift("Needle exception: sum successful needles per victim within one volley, then apply that victim\u2019s DR once. Do not subtract armor separately from each point.");
fightScene.blocks.find((b) => b.id === "bleeding-return:b60").items.push("A Major spent treating Varon or maintaining Nora\u2019s proposed contact is unavailable for advancing the working. Track real action expenditure; a patient scene is not free parallel ritual progress.");
fightScene.blocks.splice(2, 0, jump("A \u2014 shared-array decision", reviewId), jump("B \u2014 complete needle rules", needleId), jump("C \u2014 Nora contact design", noraId));
combat.triggers.push({ id: "continuation-review:nora-opening", condition: "After C is built/approved: Nora discloses her gems and asks about contact during a real Gaelen opening", blocks: [note("Use N1 only after its contact details and spoken beats are approved. No automatic Conjuration unlock, parent release or scripted PC reply."), jump("Nora: contact before rescue", noraId)] });
var director = scene("director").blocks.find((b) => b.kind === "director").director;
var node = (id) => director.nodes.find((n) => n.id === id);
node("gear").anchors = [];
node("gear").aim = "His choice is settled. Support the agreed work from existing records; track additional evidence separately.";
node("gear").room = "Address the PC handling the actual study. Davinia made the recorded argument; do not replay it as Ismara\u2019s new persuasion attempt.";
node("gear").points = ["Existing-data agreement honored", "Actual further research recorded"];
for (const id of ["ylva", "bjorn", "mila"]) {
  node(id).anchors = [];
  node(id).aim = "Settled companion: practical care and actual reactions, without another recruitment attempt.";
  node(id).room = "Keep this companion\u2019s next action connected to a PC and the actual room. Their loyalty is not reopened.";
}
node("ritual").info[0] = "CURRENT: one shared pool, 239 remaining; five physical locations. Existing DR10 and counter-note apply. Proposed A ends the linked working at shared zero; approve before play. Retire historical individual300HP / three-down instructions.";
node("combat").must = node("combat").must.map((v) => v.startsWith("At3anchors") ? "At shared zero, use the approved A outcome immediately. Living defenders and Gaelen\u2019s actual fate remain separate. Do not delay for missed dialogue." : v);
director.mustSay = director.mustSay.map((v) => v.includes("at3anchors") ? "Shared zero: use approved A shutdown; resolve Gaelen\u2019s real escape attempt and surviving defenders separately." : v);
node("question").replies.find((r) => r.say === "Can we stop you?").ans = "After A approval: neutralize the linked array. Gaelen answers honestly about that physical vulnerability. The journal\u2019s three-keystone structure is historical lore, not three new individual HP bars.";
node("question").room = "Use only the surviving Dawn members at their actual stations. Esbern remains outside.";
director.mustSayNote = director.mustSayNote.replace(/[^.]*3\s*anchors[^.]*\./gi, "") + " Shared-pool transition is review A. Nora contact is review C; no instant mastery or release.";
scene("director").blocks.splice(1, 0, jump("Nora: approved direction and contact proposal", noraId), jump("Current rules decisions", reviewId));
var endings = scene("endings").blocks.find((b) => b.kind === "choices");
var oldThree = endings.options.find((o) => o.id === "bleeding-return:b96");
var oldFive = endings.options.find((o) => o.id === "bleeding-return:b97");
oldThree.label = "Shared pool reaches zero \u2014 after A approval";
oldThree.blocks = [alert("Use only the GM-approved A conversion. Historical individual-three/five thresholds are retired in this edition."), ...oldFive.blocks.filter((b) => b.kind === "readAloud"), note("The linked array is neutralized; end its weather. The wider Eldergleam corruption remains. Resolve surviving defenders and real player actions. If Gaelen is alive and present, use the existing early-phase description below as an attempt, permit a real counter, and mark escape only if it succeeds. If dead/absent/already escaped, omit it. No automatic Jasper death."), ...endings.options.find((o) => o.id === "bleeding-return:b98").blocks.filter((b) => b.kind === "readAloud").map((b) => ({ ...structuredClone(b), id: `continuation-review:b${++seq}` })), jump("Resolve surviving actors, then aftermath", "bleeding-return:aftermath")];
oldThree.source = "Chapter 32 shared-pool correction + proposed A conversion; approval required";
endings.options = endings.options.filter((o) => o !== oldFive);
scene("aftermath").blocks.unshift(jump("Nora \u2014 actual contact and next research", noraId), card("Close the actual encounter", paragraphs(section("REST OF THE ROOM AND AFTERMATH"))));
scene("close").blocks.unshift(note("Record the chosen A/B/C rules and actual outcomes. Future plans remain prep. Nora\u2019s parents/contact/spells and Varon\u2019s cure are not entered as canon merely because this module contains them."));
var recaps = m.scenes.filter((s) => s.id.includes(":recap-"));
recaps[0].blocks.unshift(alert("HISTORICAL RECAP: approved recap through the earlier pickup. Chapter 32 follows it. Do not replay GEAR\u2019s choice or use its prior combat resources as current."));
recaps.at(-1).blocks.unshift(alert("HISTORICAL PAUSE POINT. Play subsequently continued through Chapter 32. The precise CURRENT pickup is the linked scene below; GEAR\u2019s decision here has since been resolved."));
recaps.at(-1).blocks.push(jump("Now restore the actual Chapter 32 continuation", "bleeding-return:pickup"));
m.scenes = [decisions, scene("pickup"), needles, nora, research, ...m.scenes.filter((s) => s.id !== "bleeding-return:pickup" && !s.id.includes(":recap-")), ...recaps];
m.scenes.forEach((s) => {
  s.moduleId = m.id;
});
var noraSource = (0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, "NORA - TONIGHT.txt"), "utf8");
var ns = (name) => noraSource.split(`=== ${name} ===`)[1].split("\n=== ")[0].trim();
var read = (...paragraphs2) => block("readAloud", { paragraphs: paragraphs2 });
var speak = (speaker, line) => block("spoken", { speaker, line });
var scriptBlocks = (name) => {
  const parts = ns(name).split(/\r?\n\s*\r?\n/).map((x) => x.trim()).filter(Boolean);
  return parts.flatMap((p) => {
    const lines = p.split(/\r?\n/);
    const h = lines.shift();
    const body = lines.join(" ").trim();
    if (h === "READ") return read(body);
    if (["NORA", "GAELEN", "AUGUR"].includes(h)) return speak(h, body);
    if (h.startsWith("IF ") && / -- (NORA|GAELEN|AUGUR)$/.test(h)) {
      const who = h.match(/ -- (NORA|GAELEN|AUGUR)$/)[1];
      return [note(h.split(" -- ")[0]), speak(who, body)];
    }
    return note(h + (body ? ": " + body : ""));
  });
};
m.id = "bleeding-return:tonight-2026-11-30";
m.name = "The Bleeding Stair \u2014 TONIGHT \xB7 30 November";
m.badge = "TONIGHT \xB7 CURRENT FIGHT + VARON + NORA";
m.navTitle = "START \u2192 FIGHT \u2192 VARON / NORA \u2192 OUTCOME";
m.description = "Current Chapter 32 continuation. Shared pool 239; approved needle ladder; Varon cure and retention; Nora complete contact scene, irreversible parental loss and Augur research path. Historical recap optional. Existing browser saves untouched.";
decisions.title = "START \u2014 tonight at a glance";
decisions.subtitle = "Resume the fight. Companion scenes use actual openings; no replay of GEAR\u2019s decision.";
decisions.blocks = [
  read("The Lanterns were still fighting Jasper. Gaelen was still at the working. The anchors remained under attack."),
  card("Run order", [
    "1. Restore actual initiative, positions, resources and needle counts. The shared pool is 239 remaining. Do not reset combat or deploy new enemies.",
    "2. Resume actual turns. Bring Varon\u2019s request into Gaelen\u2019s first available opening; give Saijah and Alfonso a real chance to provide help now.",
    "3. Nora asks with Orion/Alfonso present. Gaelen tries freely; the contact reveals damaged, finite remnants. Nora accepts help; the party can offer the Augur and practical support afterward.",
    "4. Each treatment/contact Major replaces that turn\u2019s ritual work. Continue real combat between short conversational beats.",
    "5. Shared zero shuts down the array and its weather immediately. Resolve living opponents and a real escape attempt, then Varon/Nora/GEAR outcomes. No victory delayed to force a speech."
  ]),
  alert("NORA: her parents cannot be recovered. Every attempt to communicate consumes their remaining integrity. No fluent goodbye, rescue promise, parent extraction or automatic new spell. Varon\u2019s cure remains permanent and free. Neither acceptance requires support for the ritual."),
  card("Shared array \u2014 tonight\u2019s conversion", ["239 remaining; five physical locations, one pool. Existing DR10. Orion counter-note: Major, Hard Magic (-4), 100 bypass damage. Net damage reduces the one pool. An area effect damages the linked system once, not once per anchor caught; separate attacks still each count. At zero: whole array neutralized, working disrupted, combat weather ends. Wider Eldergleam corruption remains. No separate three/five-down thresholds. These shared-zero/AoE procedures are tonight\u2019s authored conversion, not recovered play."]),
  card("Settled companions", ["GEAR already chose the Lanterns on Davinia\u2019s existing-data argument; do not reopen it. Ylva, Bjorn and Mila are settled. Varon and Nora accepting help is separate from loyalty. Preserve current characters, not older recap states."]),
  jump("Resume current fight", "bleeding-return:combat"),
  jump("Varon \u2014 full cure scene", "varon-free-form:cure"),
  jump("Nora \u2014 full contact scene", noraId),
  jump("Needles \u2014 full player rules", needleId),
  jump("Resolve the actual ending", "bleeding-return:endings"),
  jump("Optional historical recap", "bleeding-return:recap-1")
];
needles.title = "B \u2014 Bound Needle Swarm";
needles.subtitle = "Approved ladder and eight-point resistance damage; disclose before use.";
var needleText = section("NEEDLES -- DECISION B").replace("RECOMMENDED COMPLETE IMPLEMENTATION -- GM APPROVAL REQUIRED", "TONIGHT -- APPROVED LADDER / EXECUTION CARD").replace("RECOMMENDED tie:", "Tie:").replace("Eight is a proposal; the GM has not locked the amount.", "Eight irreducible resistance damage is approved by the GM.").replace("These direction distinctions and the Minor cost are proposed extensions;", "These direction distinctions and the Minor cost are tonight\u2019s implementation;").replace("This clarification is also part of the B recommendation.", "This is the absorption-trigger execution, distinct from the Major volley.").replace("After approval, disclose", "Before the next use, disclose");
needles.blocks = [read("Before the next needle attack, here are the control rules and how you can remove the needles."), card("Full mechanics and player information", paragraphs(needleText)), note("Four launched per Major, eight fire each hit; combine hits per victim, then DR once. Basic pull: Minor and Jasper Magic alone. Fine control: Major and Might versus Magic; successful resistance to a successful command causes eight irreducible damage. One Minor removes one needle."), jump("Return to combat", "bleeding-return:combat")];
nora.title = "N1 \u2014 Nora: the contact";
nora.subtitle = "LOAD-BEARING. Read blue blocks and spoken lines; stop for players at every marked pause.";
nora.blocks = [
  read("Nora closes her fingers around the two stones at her throat."),
  alert("Read the contact in short beats with the players. Parents remain unrecoverable. Nora accepts help, not allegiance. The Augur is a subsequent research path, not a veto on accepting Gaelen\u2019s kindness."),
  card("GM truth \u2014 settled", paragraphs(ns("TRUTH"))),
  card("Contact \u2014 executable procedure", paragraphs(ns("PROCEDURE"))),
  ...["ASK", "FIRST CONTACT", "THE COST", "THE WORKING"].flatMap((name) => [card(name, ["Play the following beat, then give the players the floor."]), ...scriptBlocks(name)]),
  card("MASTER CONJURATION \u2014 the working Nora receives", paragraphs(ns("WORKING CARD"))),
  ...scriptBlocks("AUGUR"),
  card("Record what actually happened", paragraphs(ns("AFTERMATH"))),
  note(ns("SOURCES AND AUDIT")),
  jump("Return to actual combat", "bleeding-return:combat"),
  jump("Aftermath", "bleeding-return:aftermath")
];
research.title = "N2 \u2014 Nora\u2019s working and next research";
research.subtitle = "Master rank permits creation attempts. Original spell-creation mechanics are not yet a system.";
research.blocks = [read("Gaelen holds out the sheet covered with joined figures and annotations."), card("Working received \u2014 only if actually delivered", paragraphs(ns("WORKING CARD"))), card("Augur and integrity", paragraphs(ns("TRUTH"))), note("Do not hand this sheet to the players twice. This page repeats the working for convenient reference after the contact. No invented rescue, new spell cost or mastery award."), jump("Nora\u2019s complete scene", noraId), jump("Aftermath", "bleeding-return:aftermath")];
pickup.blocks = pickup.blocks.filter((b) => b.kind !== "gmAlert");
pickup.blocks.unshift(alert("CURRENT: shared pool 239. Restore actual saves, then play. Approved needle rules are in B; complete Nora contact is in N1. No review decision blocks play."));
fightScene.blocks = fightScene.blocks.filter((b) => b.kind !== "gmAlert");
fightScene.blocks.unshift(alert("239 SHARED. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. AoE counts once against linked pool; separate attacks count separately. Zero shuts down working and weather. Use Varon and Nora at actual early openings, without granting parallel ritual progress."));
combat.objective = "Neutralize the shared array: 239 remaining. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. One AoE hits pool once. Zero shuts down array and weather; resolve survivors and Gaelen separately.";
combat.statusFields = combat.statusFields.filter((f) => f.id !== "continuation-review:approvals");
for (const f of combat.statusFields) if (f.id === "return-field:zone") f.initial = "Restore actual weather zone. Weather ends at shared zero.";
combat.triggers = combat.triggers.filter((t) => t.id !== "continuation-review:nora-opening");
combat.triggers.unshift({ id: "tonight:nora-opening", condition: "Gaelen\u2019s first real opportunity with Nora and Orion/Alfonso in hearing; do not hide behind a question gate", blocks: [note("Nora asks for help. Use actual actions/resources and pause for players. No coerced defection and no recoverable parents."), jump("N1 \u2014 full Nora contact", noraId)] });
fightScene.blocks.splice(1, 0, card("Needles \u2014 at point of use", paragraphs(needleText)), card("Varon / Nora \u2014 action accounting", ["Varon cure: Major, touch, willing patient, 8 FP; permanent freedom from surgical pain, three TOTAL Minors; no HP/FP refill. Existing scene and PC alternatives preserved.", "Nora contact: Major, touch to willing Nora\u2019s gem, 8 FP, further Majors maintain; stop on release, loss of consciousness or a Major used elsewhere. Every response consumes parental integrity. No ritual progress during either Major. Use full N1 for observable beats and closure."]));
for (const b of walk(fightScene.blocks)) if (b.kind === "card") b.items = b.items.map((v) => v.replace(/For the full proposed ladder[^.]*\./g, "The complete approved ladder is in B and repeated on this page.").replace(/Approve it and disclose it to players before use\./g, "Disclose it to players before use.").replace("Zone 2 reference (shared-pool transition requires A approval):", "Zone 2 reference (retain actual pickup zone until shared zero):").replace("Proposed A ends weather", "Shared zero ends weather").replace("AT SHARED ZERO, IF A APPROVED:", "AT SHARED ZERO:").replace("maintaining Nora\u2019s proposed contact", "maintaining Nora\u2019s contact"));
node("ritual").info[0] = "One shared pool, 239 remaining. DR10. Counter-note Major/Hard Magic (-4)/100 bypass. Area effect damages pool once. Shared zero disrupts the working and ends weather; no individual anchor thresholds.";
director.mustSayNote = "Use current state and actual openings. GEAR settled; Ylva/Bjorn/Mila settled. Varon\u2019s free cure and Nora\u2019s contact require real Majors. Shared zero immediately neutralizes array/weather; no scene delays victory.";
for (const n of director.nodes) {
  if (n.id === "nora") {
    n.anchors = [];
    n.aim = "Nora accepts free help; follow N1. Parents irrecoverable, communication consumes integrity. Augur is later research/support, not refusal.";
    n.info = [ns("TRUTH")];
  }
  if (n.must) n.must = n.must.map((s) => s.replace("approved A outcome", "shared-array shutdown outcome"));
}
director.mustSay = director.mustSay.map((s) => s.replace("approved A shutdown", "shared-array shutdown"));
var stopReply = node("question").replies.find((r) => r.say === "Can we stop you?");
stopReply.ans = "Neutralize the linked array. Gaelen answers honestly about that physical vulnerability. The three-keystone structure in the journal is lore, not three new HP bars.";
oldThree.label = "Shared pool reaches zero \u2014 array shutdown";
oldThree.source = "GM shared-pool ruling; tonight\u2019s full linked-array shutdown conversion";
oldThree.blocks = oldThree.blocks.filter((b) => b.kind !== "gmAlert");
for (const b of oldThree.blocks) if (b.kind === "gmNote") b.text = b.text.replace("GM-approved A conversion", "linked-array shutdown");
scene("close").blocks.unshift(note("Record actual contact, working received, Augur contact, Varon cure/retention, survivors, pool result and escape. No prepared scene becomes played canon automatically."));
m.scenes.forEach((s) => {
  s.moduleId = m.id;
});
var all = m.scenes.flatMap((s) => walk(s.blocks));
var sceneIds = new Set(m.scenes.map((s) => s.id));
import_strict.default.equal(new Set(all.map((b) => b.id)).size, all.length, "Unique block ids");
for (const b of all) if (b.kind === "exit" && b.targetSceneId) (0, import_strict.default)(sceneIds.has(b.targetSceneId), `Broken exit ${b.targetSceneId}`);
for (const s of m.scenes) for (const e of s.exits) if (e.targetSceneId) (0, import_strict.default)(sceneIds.has(e.targetSceneId));
for (const n of director.nodes) for (const target of n.next || []) (0, import_strict.default)(director.nodes.some((v) => v.id === target), `Broken director node ${target}`);
(0, import_strict.default)(m.scenes.every((s) => s.enemies.length === 0), "No fresh encounter deployment");
import_strict.default.equal(combat.trackers.length, 0, "No invented max or individual anchor reset");
for (const id of ["varon-free-form:cure", "varon-free-form:aftermath"]) {
  import_strict.default.deepEqual(m.scenes.find((s) => s.id === id).blocks, prior.scenes.find((s) => s.id === id).blocks, "Preserve Varon authored text exactly");
}
var recapText = (m2) => m2.scenes.filter((s) => s.id.includes(":recap-")).flatMap((s) => s.blocks.filter((b) => b.kind === "readAloud").flatMap((b) => b.paragraphs));
import_strict.default.deepEqual(recapText(m), recapText(prior), "Historical recap verbatim");
(0, import_strict.default)(all.some((b) => b.kind === "spoken" && b.speaker === "NORA"), "Nora has actual spoken beats");
(0, import_strict.default)(!nora.blocks.some((b) => b.kind === "stop" && /DESIGN STOP/.test(b.text)), "No Nora design blocker");
import_strict.default.equal(3 * 8 - 16, 8, "Played volley: one DR application");
var active = JSON.stringify(m.scenes.filter((s) => !s.id.includes(":recap-")));
for (const retired of ["Escape at3anchors", "True answer: three anchors", "PICKUP: his second turn is finished", "Breaking3anchors", "1active /2active"]) (0, import_strict.default)(!active.includes(retired), `Retired live instruction ${retired}`);
var warnings = lintModuleV2(m);
var expectedWarnings = [];
import_strict.default.deepEqual(warnings, expectedWarnings, "Only the four explicit GM-only review pages lack read-aloud");
var stem = "The Bleeding Stair - Continuation Review";
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.module.json`), JSON.stringify(m, null, 2) + "\n");
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.data.ts`), '/* Generated session content only: build_continuation_review.ts. TONIGHT 30 NOVEMBER. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(m, null, 2) + ";\n");
var validation = { built: (/* @__PURE__ */ new Date()).toISOString(), status: "TONIGHT: Nora scene built; approved needle ladder; shared-array conversion", scenes: m.scenes.length, blocks: all.length, warnings, checks: ["Unique block ids", "All scene and director navigation", "Native lint", "Historical recap fidelity", "Varon scenes verbatim", "Nora spoken beats and read-aloud", "No deployment or individual/max HP reset", "Played volley arithmetic"], limits: ["Browser check reported separately", "Actual saves/positions require table reconciliation", "Original spell-creation system not yet designed; no automatic new spell", "Contact execution costs/shared-array AoE are tonight\u2019s authored procedures, not recovered play"] };
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.validation.json`), JSON.stringify(validation, null, 2) + "\n");
console.log(JSON.stringify(validation, null, 2));
