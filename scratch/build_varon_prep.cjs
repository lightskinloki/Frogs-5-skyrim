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

// Toryggs legacy/Adventure modules/choice gate 3/build_varon_prep.ts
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
  for (const b2 of blocks) {
    fn(b2);
    if (b2.kind === "branch") walkBlocks(b2.blocks, fn);
    if (b2.kind === "choices") b2.options.forEach((o) => walkBlocks(o.blocks, fn));
    if (b2.kind === "combat") {
      b2.combat.trackers.forEach((t) => walkBlocks(t.triggerBlocks, fn));
      b2.combat.triggers.forEach((t) => walkBlocks(t.blocks, fn));
    }
  }
}
var blank = (s) => !s || !s.trim();
function lintModuleV2(module3) {
  const w = [];
  const scenes = module3.scenes;
  if (scenes.length === 0) w.push("No scenes yet.");
  const ids2 = new Set(scenes.map((s) => s.id));
  (module3.tierTables ?? []).forEach((t) => {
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
    const n2 = `Scene ${i + 1} "${s.title}"`;
    const all2 = [];
    walkBlocks(s.blocks, (b2) => all2.push(b2));
    const kind = s.kind ?? "scene";
    if (s.blocks.length === 0) w.push(`${n2}: empty.`);
    if ((kind === "scene" || kind === "opening" || kind === "resolution" || kind === "conversation") && !all2.some((b2) => b2.kind === "readAloud" && b2.paragraphs.some((p) => !blank(p)))) {
      w.push(`${n2}: no read-aloud (every scene opens with one).`);
    }
    if (s.exits.length === 0 && i < scenes.length - 1 && kind !== "endings" && !all2.some((b2) => b2.kind === "exit")) {
      w.push(`${n2}: no EXIT. The GM won't know where it leads.`);
    }
    s.exits.forEach((e) => {
      if (e.targetSceneId && !ids2.has(e.targetSceneId)) w.push(`${n2}: an exit points at a deleted scene.`);
    });
    all2.forEach((b2) => {
      switch (b2.kind) {
        case "readAloud":
          if (b2.paragraphs.every(blank)) w.push(`${n2}: an empty read-aloud.`);
          break;
        case "gmAlert":
        case "gmNote":
          if (blank(b2.text) && !b2.items?.length) w.push(`${n2}: an empty ${b2.kind === "gmAlert" ? "GM alert" : "GM note"}${b2.tag ? ` (${b2.tag})` : ""}.`);
          break;
        case "spoken":
          if (blank(b2.line)) w.push(`${n2}: ${b2.speaker || "an NPC"} has an empty spoken line.`);
          break;
        case "card":
          if (!b2.items.some((x) => x.trim()) && !(b2.quotes ?? []).some((x) => x.trim()) && blank(b2.note)) w.push(`${n2}: the card "${b2.title}" is empty.`);
          break;
        case "check":
          if (DIFFICULTY_PENALTY[b2.difficulty] !== b2.penalty) w.push(`${n2}: check "${b2.label ?? b2.difficulty}" has a modifier that doesn't match ${b2.difficulty}.`);
          break;
        case "exit":
          if (b2.targetSceneId && !ids2.has(b2.targetSceneId)) w.push(`${n2}: a jump points at a deleted scene.`);
          break;
        case "choices":
          b2.options.forEach((o) => {
            if (o.blocks.every((x) => x.kind === "text" && blank(x.text))) w.push(`${n2}: ${b2.variant === "endings" ? "ending" : "choice"} "${o.label}" has nothing in its panel.`);
          });
          break;
        case "director": {
          const d = b2.director;
          const nodeIds = new Set(d.nodes.map((x) => x.id));
          if (d.mustSay.length === 0) w.push(`${n2}: ${d.npc}'s director has no must-say lines (the red banner). Fine if there truly are none.`);
          d.nodes.forEach((x) => {
            if (x.id === d.hubNodeId) return;
            if (blank(x.aim) && !x.anchors?.length && !x.info?.length) w.push(`${n2}: director node "${x.title}" is empty.`);
            x.next.forEach((t) => {
              if (!nodeIds.has(t)) w.push(`${n2}: director node "${x.title}" links to a deleted node.`);
            });
          });
          if (!nodeIds.has(d.hubNodeId)) w.push(`${n2}: ${d.npc}'s director lost its hub node.`);
          break;
        }
        case "combat": {
          const c = b2.combat;
          if (c.tierTableId && !(module3.tierTables ?? []).some((t) => t.id === c.tierTableId)) w.push(`${n2}: combat uses a roll table that was deleted.`);
          c.trackers.forEach((t) => {
            if (t.threshold && t.threshold > t.targets.length) w.push(`${n2}: "${t.title}" fires at ${t.threshold} down but has ${t.targets.length} targets.`);
            if (t.threshold && t.triggerBlocks.length === 0) w.push(`${n2}: "${t.title}" has a threshold but nothing to run when it fires.`);
          });
          c.triggers.forEach((t) => {
            if (t.blocks.length === 0) w.push(`${n2}: trigger "${t.condition}" has no content.`);
          });
          break;
        }
      }
    });
  });
  return w;
}

// Toryggs legacy/Adventure modules/choice gate 3/build_varon_prep.ts
var dir = "C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3";
var input = (0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, "VARON - FREEDOM OF FORM.txt"), "utf8");
var module2 = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, "The Bleeding Stair - Tonight.module.json"), "utf8"));
var baseline = structuredClone(module2);
var seq = 0;
var b = (kind, data) => ({ id: `varon-free-form:b${++seq}`, kind, ...data });
var gm = (text) => b("gmNote", { text });
var alert = (text) => b("gmAlert", { text });
var card = (title, items) => b("card", { title, items });
var jump = (description, targetSceneId) => b("exit", { description, targetSceneId });
var section = (start, end) => input.split(start)[1].split(end)[0].trim();
var paras = (text) => text.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\r?\n/g, " ").trim()).filter(Boolean);
function script(text) {
  return text.split(/\r?\n\s*\r?\n/).filter((p) => p.trim()).flatMap((p) => {
    const lines = p.trim().split(/\r?\n/);
    const head = lines.shift();
    const body = lines.join(" ").trim();
    if (head.startsWith("READ ALOUD")) return [
      ...head.includes("--") ? [gm(head)] : [],
      b("readAloud", { paragraphs: [body] })
    ];
    if (/^(GAELEN|VARON)(?: --|$)/.test(head)) return [
      ...head.includes("--") ? [gm(head)] : [],
      b("spoken", { speaker: head.split(" --")[0], line: body })
    ];
    if (head.startsWith("STOP:")) return [b("stop", { text: [head.slice(5).trim(), body].filter(Boolean).join(" ") })];
    if (head === "GM -- GIVE THESE TERMS ALOUD, NOT BEHIND A QUESTION GATE") return [
      gm("Give the full terms aloud before consent. This is plain GM clarification, not secret lore."),
      b("readAloud", { paragraphs: [body] })
    ];
    return [gm([head, body].filter(Boolean).join(" "))];
  });
}
function scene(id, title, subtitle, blocks) {
  return { id, moduleId: module2.id, title, subtitle, type: "social", kind: "conversation", schemaVersion: 2, blocks, enemies: [], exits: [], tags: ["Fire B", "next-session-prep", "Varon"] };
}
var walk = (blocks) => blocks.flatMap((x) => [x, ...walk(x.blocks || []), ...(x.options || []).flatMap((o) => walk(o.blocks)), ...x.kind === "combat" ? [...x.combat.trackers.flatMap((t) => walk(t.triggerBlocks)), ...x.combat.triggers.flatMap((t) => walk(t.blocks))] : []]);
var findScene = (id) => module2.scenes.find((s) => s.id === `bleeding-return:${id}`);
module2.id = "bleeding-return:next-prep-2026-11-24";
module2.name = "The Bleeding Stair \u2014 Next Session \xB7 Varon \xB7 IN PREPARATION";
module2.badge = "24 NOVEMBER \xB7 VARON DESIGN SAVED";
module2.navTitle = "VARON: CURE \u2192 FREE FORM \u2192 STAY / LEAVE";
module2.description = "Varon\u2019s approved unconditional cure, gradual Free Form, and possible Valenwood departure. Varon scenes first. Other companion prep and shared-pool encounter reconciliation are still in progress; this is not a certified complete next-session sheet.";
module2.sourcePath = (0, import_node_path.resolve)(dir, "The Bleeding Stair - Next Session.module.json");
var cureId = "varon-free-form:cure";
var aftermathId = "varon-free-form:aftermath";
var cure = scene(cureId, "V1 \u2014 Varon: help without allegiance", "Offer early in the live encounter. Real cure; no recruitment payment.", [
  alert("FUTURE PREP, NOT PLAYED. This replaces the old Varon defection branch. Start here to review Varon; do not replay the old entrance/GEAR decision. Other next-session prep remains unfinished."),
  card("Locked purpose and player agency", paras(section("I. THE LOCKED DESIGN", "II. WHAT IS SETTLED"))),
  ...script(section("III. THE LIVE SCENE", "IV. AFTERMATH")),
  card("Cure implementation \u2014 NEW DEFAULTS, not previously approved numbers", paras(section("IMPLEMENTATION DEFAULTS -- NEW PREP, REVIEWABLE; NOT OLD RULES OR PLAY", "FREE FORM -- LEARNING CARD"))),
  card("Free Form \u2014 complete current learning card; NEW implementation defaults", paras(section("FREE FORM -- LEARNING CARD (IMPLEMENTATION DEFAULTS)", "III. THE LIVE SCENE"))),
  b("combat", { combat: {
    title: "Varon \u2014 record actual outcome, not the plan",
    objective: "Keep cure, progression and retention separate. These fields do not alter his character sheet automatically.",
    statusFields: [
      { id: "varon-free-form:cure-state", label: "Treatment / provider", initial: "Not yet played" },
      { id: "varon-free-form:form", label: "Chosen resting form", initial: "Breton proposed; consent not yet played" },
      { id: "varon-free-form:stage", label: "Control stage / daily study successes", initial: "Not yet cured; no successes awarded" },
      { id: "varon-free-form:minors", label: "Minor actions / sheet update", initial: "Normal until cure; then 3 TOTAL" },
      { id: "varon-free-form:response", label: "Party\u2019s actual help / response", initial: "Not yet played" },
      { id: "varon-free-form:retention", label: "Stay / Valenwood / other chosen result", initial: "Unresolved; never automatic Dawn recruitment" }
    ],
    trackers: [],
    cards: [],
    triggers: [],
    enemies: [],
    tierNote: "No encounter deployment, automatic healing, NPC mutation, loyalty roll, or resource reset."
  } }),
  jump("Return to live combat", "bleeding-return:combat"),
  jump("Afterward: staying or leaving", aftermathId)
]);
var aftermath = scene(aftermathId, "V2 \u2014 Varon: what freedom means afterward", "Retained convictions or Valenwood. The cure is never a loyalty transaction.", [
  alert("Use the actual cure/party response. A cured Varon does not join the Dawn. He may stay, or choose his own road. Never decide Saijah\u2019s reply."),
  ...script(section("IV. AFTERMATH -- STAY OR LEAVE, NEVER AUTOMATIC DAWN RECRUITMENT", "V. CONTINUITY AND SUPERSESSION")),
  card("Current source and supersession notes", paras(section("V. CONTINUITY AND SUPERSESSION", "VOICE CHECK, WRITING GUIDE IX.0-8"))),
  card("Dialogue audit \u2014 IX.0\u20138", paras(input.split("VOICE CHECK, WRITING GUIDE IX.0-8")[1])),
  jump("Return to Varon\u2019s treatment / ability card", cureId),
  jump("Return to the company\u2019s aftermath", "bleeding-return:aftermath")
]);
var allOriginal = module2.scenes.flatMap((s) => walk(s.blocks));
var director = allOriginal.find((x) => x.kind === "director").director;
var n = (id) => director.nodes.find((x) => x.id === id);
n("varon").aim = "Freely help the man asking. Cure and retention are separate. No defection bargain.";
n("varon").anchors = [];
n("varon").info = [
  "Open V1 for the complete exchange, consent terms, effective-now PC alternatives, actual cure and Free Form progression. Do not improvise from the retired no-personal-cure node.",
  "Gaelen helps even if Varon stays with the Lanterns and continues opposing him. No oath, debt, concealed price, emotional mutilation or withdrawal of the cure.",
  "Varon discloses his own private request to Alfonso. Gaelen does not know it by authorial omniscience.",
  "Unless the party actually helps him now, Varon accepts the treatment. A promise or persuasion roll does not postpone it. Resolve physical interference as actual interference, not loyalty.",
  "Breton resting image; freedom of form develops through practice. Immediate 3 total Minors. Use V1\u2019s full learning card; no instant unrestricted disguise.",
  "If he leaves afterward, use V2: Valenwood, warning Orion, awkward farewell with Saijah. He does not join the Dawn."
];
n("varon").room = "His hand at the ear scar is visible to Saijah/Alfonso. Give them the next action. Use the linked V1 scene.";
n("varon").points = ["Help offered without allegiance", "Real immediate alternative heard", "Consent and complete terms", "Actual cure recorded", "Retention separate"];
n("saijah").room = "Varon\u2019s actual need can bring her into V1. She can help him or respect his choice; affection alone does not postpone relief.";
n("gear").info = ["ALREADY RESOLVED: Davinia pointed out that the relevant data was already in GEAR\u2019s records. Working from it with the Lanterns was more useful than supplemental ritual observations and losing them as allies.", "Do not rerun his decision, make it about affection, or replace it with a generic promise. Separate research/officiant evidence remains whatever was actually obtained."];
for (const id of ["ylva", "bjorn", "mila"]) n(id).info.push("SETTLED for this encounter: do not reopen loyalty. The Lanterns already met this companion\u2019s immediate need.");
director.mustSayNote += " Varon\u2019s help is unconditional. Use V1, not the retired defection branch.";
var live = findScene("live");
live.blocks = [alert("GEAR\u2019S CHOICE ALREADY HAPPENED. Do not repeat the old practical-choice opening."), b("readAloud", { paragraphs: ["GEAR has chosen to work with you from the records he already holds. The fight around the anchors continues."] }), card("What actually persuaded GEAR \u2014 GM clarification", n("gear").info), jump("Offer Varon real help", cureId), jump("Continue the live room", "bleeding-return:director")];
var fightScene = findScene("combat");
var fight = fightScene.blocks.find((x) => x.kind === "combat");
var oldVaron = fight.combat.triggers.find((x) => x.id === "return-varon-visible");
oldVaron.condition = "First available Gaelen opening: Varon asks for actual help; Saijah/Alfonso can act";
oldVaron.blocks = [gm("Do not postpone behind generic speeches or a lore-question gate. Use the full V1 exchange. No automatic Dawn recruitment."), jump("Varon: unconditional cure and control", cureId)];
var oldField = fight.combat.statusFields.find((x) => x.id === "return-field:varon-choice");
oldField.label = "Varon \u2014 cure / retention";
oldField.initial = "Use V1 outcome fields; neither event has happened yet";
fight.combat.trackers = [];
fight.combat.objective = "PREP CHECK: GM\u2019s shared obelisk pool has 239 remaining. Individual-anchor trackers are retired. Shared-pool disruption/weather conversion still needs explicit reconciliation before running the next session.";
fightScene.blocks.unshift(alert("NEXT SESSION IS STILL IN PREPARATION. Varon is integrated. Shared pool/weather, needle ladder and remaining companion work are not certified complete. Historical 3-of-5 ending text below is reference until reconciled; disabled old trackers cannot overwrite the shared pool."));
fight.combat.statusFields.push({ id: "varon-free-form:shared-pool", label: "Shared obelisk pool \u2014 GM reported", initial: "239 remaining; maximum not reconstructed" });
for (const block of fightScene.blocks) if (block.kind === "card" && block.title.includes("dramatic throughline")) {
  block.items = block.items.map((item) => item.startsWith("WHEN RELIEF IS OFFERED:") ? "VARON: use V1. Immediate unconditional cure unless effective help now; party response determines retention, never automatic Dawn defection." : item.startsWith("FIRST LIVE OPENING:") ? "GEAR resolved last session through Davinia\u2019s argument about existing data and useful allies. Begin the new Varon opportunity instead of replaying his choice." : item);
}
var afterChoices = walk(findScene("aftermath").blocks).find((x) => x.kind === "choices");
afterChoices.options.find((o) => o.label === "Varon / Saijah / Alfonso").blocks = [gm("Resolve the actual treatment and retention, not the retired promise-to-talk-later exchange."), jump("Varon\u2019s actual aftermath", aftermathId)];
findScene("aftermath").blocks.unshift(gm("VARON UPDATE: use V2. If Gaelen cured him, pain is resolved permanently; Free Form control is developing. If party treatment succeeded, record that actual result. No automatic Dawn defection or reset to waiting."));
for (const s of module2.scenes) for (const block of walk(s.blocks)) {
  if (block.kind === "gmNote" && block.text.startsWith("Close actual decisions before moving on:")) block.text = "Close GEAR\u2019s already-resolved choice and actual evidence; Varon\u2019s actual provider, permanent cure, developing control and retention; Jasper\u2019s fate; immediate care. Preserve earned victories and actual absences.";
  if (block.kind === "card") block.items = block.items.map((v) => v.replace("Varon\u2019s pain and mission remain.", "Varon\u2019s actual cure and chosen future are recorded in V1/V2; do not reset his pain after treatment."));
}
findScene("director").blocks.splice(1, 0, jump("NEW: Varon \u2014 full unconditional help scene", cureId));
findScene("pickup").blocks = [alert("PREP EDITION AFTER CHAPTER 32. The old November 23 pickup is superseded. Read chapter 32 and actual saves; Orion took skooma; shared obelisk pool 239. Do not reset resources or guess a new maximum."), b("readAloud", { paragraphs: ["Before we continue, check your remaining health, focus, and active effects. We are continuing the same fight."] }), gm("This edition implements Varon first. Remaining companions and the full encounter pickup are still being prepared. Its old recap and non-Varon sections remain reference, not certification for next session."), jump("Review Varon\u2019s complete scene", cureId), jump("Review current combat-prep boundary", "bleeding-return:combat")];
module2.scenes = [cure, aftermath, ...module2.scenes];
module2.scenes.forEach((s) => {
  s.moduleId = module2.id;
});
var all = module2.scenes.flatMap((s) => walk(s.blocks));
var ids = new Set(module2.scenes.map((s) => s.id));
for (const block of all) if (block.kind === "exit" && block.targetSceneId) (0, import_strict.default)(ids.has(block.targetSceneId), `Broken exit ${block.targetSceneId}`);
for (const s of module2.scenes) for (const exit of s.exits) if (exit.targetSceneId) (0, import_strict.default)(ids.has(exit.targetSceneId));
import_strict.default.equal(new Set(all.map((x) => x.id)).size, all.length, "Unique block ids");
(0, import_strict.default)(module2.scenes.every((s) => s.enemies.length === 0), "Never deploy/reset live combat");
var spoken = all.filter((x) => x.kind === "spoken");
var authoredSpoken = [...section("III. THE LIVE SCENE", "V. CONTINUITY AND SUPERSESSION").matchAll(/^(GAELEN|VARON)(?: --[^\r\n]*)?\r?\n([^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*)/gm)].map((m) => ({ speaker: m[1], line: m[2].replace(/\r?\n/g, " ").trim() }));
var actualSpoken = [cure, aftermath].flatMap((s) => s.blocks.filter((x) => x.kind === "spoken").map((x) => ({ speaker: x.speaker, line: x.line })));
import_strict.default.deepEqual(actualSpoken, authoredSpoken, "Every authored Varon/Gaelen line stays spoken, verbatim and in order");
(0, import_strict.default)(!spoken.some((x) => x.speaker === "VARON" && x.line.includes("When we get out of here")));
(0, import_strict.default)(!JSON.stringify(n("varon")).includes("No personal cure promised"));
(0, import_strict.default)(!JSON.stringify(n("varon")).includes("Probably ONLY"));
import_strict.default.equal(fight.combat.trackers.length, 0, "Retired five-anchor controls cannot be live in shared-pool prep");
var oldRecap = baseline.scenes.filter((s) => s.id.includes(":recap-")).flatMap((s) => s.blocks.filter((x) => x.kind === "readAloud").flatMap((x) => x.paragraphs));
var recap = module2.scenes.filter((s) => s.id.includes(":recap-")).flatMap((s) => s.blocks.filter((x) => x.kind === "readAloud").flatMap((x) => x.paragraphs));
import_strict.default.deepEqual(recap, oldRecap, "Historical approved recap preserved verbatim");
var warnings = lintModuleV2(module2);
import_strict.default.deepEqual(warnings, [], "Native scene linter");
var stem = "The Bleeding Stair - Next Session";
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.module.json`), JSON.stringify(module2, null, 2) + "\n");
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.data.ts`), '/* Generated content only. Source: build_varon_prep.ts and VARON - FREEDOM OF FORM.txt. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(module2, null, 2) + ";\n");
var validation = { scenes: module2.scenes.length, blocks: all.length, source: "VARON - FREEDOM OF FORM.txt", warnings, status: "Varon integrated; overall next-session prep incomplete", checks: ["Native schema/lint", "Unique block ids", "All navigation targets", "Historical recap fidelity", "Every new NPC line spoken verbatim/in order", "No fresh combat deployment", "Retired Varon defection branch replaced", "Old shared-pool-incompatible trackers disabled"], built: (/* @__PURE__ */ new Date()).toISOString() };
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, `${stem}.validation.json`), JSON.stringify(validation, null, 2) + "\n");
console.log(JSON.stringify(validation, null, 2));
