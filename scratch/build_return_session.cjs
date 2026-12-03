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

// Toryggs legacy/Adventure modules/choice gate 3/build_return_session.ts
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_strict = __toESM(require("node:assert/strict"));

// ../../skyrim-codex/src/types/campaign.ts
var CAMPAIGN_SCHEMA_VERSION = 2;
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
function createScene(partial = {}) {
  return {
    id: crypto.randomUUID(),
    title: "Untitled Scene",
    type: "set-piece",
    kind: "scene",
    blocks: [],
    enemies: [],
    exits: [],
    tags: [],
    schemaVersion: CAMPAIGN_SCHEMA_VERSION,
    ...partial
  };
}

// ../../skyrim-codex/src/utils/sceneBlocks.ts
var uid = () => crypto.randomUUID();
function block(kind, data) {
  return { id: uid(), kind, ...data };
}
function legacyToBlocks(s) {
  const out = [];
  if (s.readAloud?.length) out.push(block("readAloud", { paragraphs: s.readAloud }));
  s.gmNotes?.forEach((n) => out.push(block("gmNote", { text: n })));
  if (s.bullets?.length) out.push(block("list", { items: s.bullets }));
  s.npcs?.forEach((npc) => {
    if (npc.line) out.push(block("spoken", { speaker: npc.name, line: npc.line }));
    if (npc.reactions?.length) {
      out.push(block("choices", {
        prompt: `${npc.name}: how they take it`,
        options: npc.reactions.map((r) => ({
          id: uid(),
          label: r.action && r.action !== "reaction" ? r.action : "Reaction",
          blocks: [block("text", { text: r.response })]
        }))
      }));
    }
  });
  s.checks?.forEach((c) => out.push(block("check", { stat: c.stat, difficulty: c.difficulty, penalty: c.penalty, label: c.label })));
  s.findables?.forEach((f) => out.push(block("findable", { name: f.name, description: f.description, readAloud: f.readAloud, nodeId: f.nodeId })));
  return out;
}
function migrateScene(raw) {
  const hasLegacy = !!(raw.readAloud?.length || raw.gmNotes?.length || raw.bullets?.length || raw.npcs?.length || raw.checks?.length || raw.findables?.length);
  const blocks = raw.blocks && raw.blocks.length ? raw.blocks : hasLegacy ? legacyToBlocks(raw) : [];
  const scene2 = createScene({
    ...raw,
    blocks,
    enemies: raw.enemies ?? [],
    exits: raw.exits ?? [],
    tags: raw.tags ?? [],
    schemaVersion: CAMPAIGN_SCHEMA_VERSION
  });
  delete scene2.readAloud;
  delete scene2.gmNotes;
  delete scene2.bullets;
  delete scene2.npcs;
  delete scene2.checks;
  delete scene2.findables;
  return scene2;
}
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
  const ids = new Set(scenes.map((s) => s.id));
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
    const n = `Scene ${i + 1} "${s.title}"`;
    const all2 = [];
    walkBlocks(s.blocks, (b2) => all2.push(b2));
    const kind = s.kind ?? "scene";
    if (s.blocks.length === 0) w.push(`${n}: empty.`);
    if ((kind === "scene" || kind === "opening" || kind === "resolution" || kind === "conversation") && !all2.some((b2) => b2.kind === "readAloud" && b2.paragraphs.some((p) => !blank(p)))) {
      w.push(`${n}: no read-aloud (every scene opens with one).`);
    }
    if (s.exits.length === 0 && i < scenes.length - 1 && kind !== "endings" && !all2.some((b2) => b2.kind === "exit")) {
      w.push(`${n}: no EXIT. The GM won't know where it leads.`);
    }
    s.exits.forEach((e) => {
      if (e.targetSceneId && !ids.has(e.targetSceneId)) w.push(`${n}: an exit points at a deleted scene.`);
    });
    all2.forEach((b2) => {
      switch (b2.kind) {
        case "readAloud":
          if (b2.paragraphs.every(blank)) w.push(`${n}: an empty read-aloud.`);
          break;
        case "gmAlert":
        case "gmNote":
          if (blank(b2.text) && !b2.items?.length) w.push(`${n}: an empty ${b2.kind === "gmAlert" ? "GM alert" : "GM note"}${b2.tag ? ` (${b2.tag})` : ""}.`);
          break;
        case "spoken":
          if (blank(b2.line)) w.push(`${n}: ${b2.speaker || "an NPC"} has an empty spoken line.`);
          break;
        case "card":
          if (!b2.items.some((x) => x.trim()) && !(b2.quotes ?? []).some((x) => x.trim()) && blank(b2.note)) w.push(`${n}: the card "${b2.title}" is empty.`);
          break;
        case "check":
          if (DIFFICULTY_PENALTY[b2.difficulty] !== b2.penalty) w.push(`${n}: check "${b2.label ?? b2.difficulty}" has a modifier that doesn't match ${b2.difficulty}.`);
          break;
        case "exit":
          if (b2.targetSceneId && !ids.has(b2.targetSceneId)) w.push(`${n}: a jump points at a deleted scene.`);
          break;
        case "choices":
          b2.options.forEach((o) => {
            if (o.blocks.every((x) => x.kind === "text" && blank(x.text))) w.push(`${n}: ${b2.variant === "endings" ? "ending" : "choice"} "${o.label}" has nothing in its panel.`);
          });
          break;
        case "director": {
          const d = b2.director;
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
          const c = b2.combat;
          if (c.tierTableId && !(module3.tierTables ?? []).some((t) => t.id === c.tierTableId)) w.push(`${n}: combat uses a roll table that was deleted.`);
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

// ../../skyrim-codex/src/utils/moduleCompiler.ts
var DIFFICULTIES = [
  "Very Easy",
  "Very Hard",
  "Nearly Impossible",
  "Impossible",
  "Mythic",
  "Easy",
  "Standard",
  "Hard"
];
var CHECK_RE = new RegExp(
  `\\*\\*\\s*(${DIFFICULTIES.join("|")})\\s*(Might|Agility|Magic|Guile)?\\s*(?:\\(([+-]?\\d+)\\))?\\s*\\*\\*`,
  "gi"
);
var INLINE_EDGE_RE = /^[ \t]*@web:\s*([\w-]+)\s*\|\s*([^|]+?)\s*\|\s*([\w-]+)\s*\|\s*(.+)$/;
var NPC_LINE_RE = /^\*\*([A-Z][A-Za-z' .]+?):\*\*\s*(.*)$/;
var REACTION_RE = /^REACTION\s*\(([^)]+)\):\s*(.+)$/i;
function canonDifficulty(raw) {
  const lower = raw.toLowerCase();
  for (const d of ["Very Easy", "Very Hard", "Nearly Impossible", "Impossible", "Mythic", "Easy", "Standard", "Hard"]) {
    if (d.toLowerCase() === lower) return d;
  }
  return "Standard";
}
function extractChecks(text) {
  const out = [];
  let m;
  CHECK_RE.lastIndex = 0;
  while ((m = CHECK_RE.exec(text)) !== null) {
    const difficulty = canonDifficulty(m[1]);
    const stat = m[2]?.toLowerCase() || "none";
    const penalty = m[3] !== void 0 ? parseInt(m[3], 10) : DIFFICULTY_PENALTY[difficulty];
    out.push({
      id: uid(),
      stat,
      difficulty,
      penalty,
      label: m[0].replace(/\*\*/g, "").trim()
    });
  }
  return out;
}
function stripQuote(s) {
  return s.replace(/^>+\s?/, "").replace(/^["“]/, "").replace(/["”]$/, "").trim();
}
function isAllCapsLabel(line) {
  const t = line.trim();
  return t.length > 0 && t.length <= 60 && /^[A-Z0-9][A-Z0-9 '/\-—():.,&]+$/.test(t) && /[A-Z]/.test(t);
}
function splitScenes(md) {
  const lines = md.split(/\r?\n/);
  const scenes = [];
  let current = null;
  const start = (title) => {
    current = { title: title.trim() || "Untitled Scene", body: [] };
    scenes.push(current);
  };
  for (const line of lines) {
    const heading = line.match(/^#{1,3}\s+(.+?)\s*#*\s*$/);
    if (heading) {
      start(heading[1]);
      continue;
    }
    if (/^\s*-{3,}\s*$/.test(line)) {
      if (current && current.body.some((l) => l.trim())) start("");
      continue;
    }
    if (!current) start("");
    current.body.push(line);
  }
  return scenes.filter((s) => s.title || s.body.some((l) => l.trim()));
}
function newRawScene(title) {
  return {
    title: title || "Untitled Scene",
    type: "set-piece",
    readAloud: [],
    gmNotes: [],
    bullets: [],
    findables: [],
    npcs: [],
    checks: [],
    enemies: [],
    exits: []
  };
}
function compileScene(raw, inlineEdges) {
  const scene2 = newRawScene(raw.title);
  let mode = "none";
  let handout = null;
  let findSection = null;
  let subtitleSet = false;
  const npcByName = /* @__PURE__ */ new Map();
  const addNpc = (name, line) => {
    const key = name.toUpperCase();
    let npc = npcByName.get(key);
    if (!npc) {
      npc = { id: uid(), name };
      npcByName.set(key, npc);
      scene2.npcs.push(npc);
    }
    if (line && !npc.line) npc.line = line;
    return npc;
  };
  for (let i = 0; i < raw.body.length; i++) {
    const rl = raw.body[i];
    const line = rl.trim();
    const em = rl.match(INLINE_EDGE_RE);
    if (em) {
      inlineEdges.push({ src: em[1], type: em[2].trim(), dst: em[3], why: em[4].trim() });
      continue;
    }
    if (!line) {
      mode = "none";
      findSection = null;
      continue;
    }
    scene2.checks.push(...extractChecks(line));
    if (/^>>?\s*read\s*aloud/i.test(line)) {
      mode = "readaloud";
      continue;
    }
    const ho = line.match(/^>>?\s*handout\s*[-–—:]+\s*(.+)$/i);
    if (ho) {
      handout = { id: uid(), name: ho[1].trim(), description: "", readAloud: "", resolved: false };
      scene2.findables.push(handout);
      mode = "handout";
      continue;
    }
    if (/^gm:/i.test(line)) {
      scene2.gmNotes.push(line.replace(/^gm:\s*/i, ""));
      mode = "none";
      continue;
    }
    const find = line.match(/^find\b[ \-–—:]*(.*)$/i);
    if (find) {
      findSection = { id: uid(), name: (find[1] || "Findable").trim(), description: "", resolved: false };
      scene2.findables.push(findSection);
      mode = "none";
      continue;
    }
    const exit = line.match(/^exit\s*[-–—]*>?\s*(.+)$/i);
    if (exit) {
      const parts = exit[1].split(/\s*->\s*|\s{2,}->\s*/);
      const link = { id: uid(), description: parts[0].trim() };
      if (parts[1]) link.branchLabel = parts[1].trim();
      scene2.exits.push(link);
      mode = "none";
      continue;
    }
    const enemies = line.match(/^enemies:\s*(.+)$/i);
    if (enemies) {
      scene2.enemies.push(...enemies[1].split(",").map((s) => s.trim()).filter(Boolean));
      mode = "none";
      continue;
    }
    const reaction = line.match(REACTION_RE);
    if (reaction) {
      const npc = addNpc(reaction[1].trim());
      (npc.reactions ||= []).push({ action: "reaction", response: reaction[2].trim() });
      continue;
    }
    const npcLine = line.match(NPC_LINE_RE);
    if (npcLine) {
      addNpc(npcLine[1].trim(), npcLine[2].trim() || void 0);
      mode = "none";
      continue;
    }
    const subtitle = line.match(/^subtitle:\s*(.+)$/i);
    if (subtitle) {
      scene2.subtitle = subtitle[1].trim();
      subtitleSet = true;
      continue;
    }
    if (mode === "readaloud") {
      scene2.readAloud.push(stripQuote(line));
      continue;
    }
    if (mode === "handout" && handout) {
      handout.readAloud = handout.readAloud ? `${handout.readAloud}

${stripQuote(line)}` : stripQuote(line);
      continue;
    }
    const bullet = line.match(/^[-*•]\s+(.+)$/);
    if (bullet) {
      if (findSection) {
        findSection.description = findSection.description ? `${findSection.description}
${bullet[1].trim()}` : bullet[1].trim();
      } else {
        scene2.bullets.push(bullet[1].trim());
      }
      continue;
    }
    const italic = line.match(/^\*([^*]+)\*$/);
    if (italic && !subtitleSet && scene2.readAloud.length === 0 && scene2.bullets.length === 0) {
      scene2.subtitle = italic[1].trim();
      subtitleSet = true;
      continue;
    }
    if (isAllCapsLabel(line)) continue;
    scene2.bullets.push(line);
  }
  if (/combat|initiative|fight|battle/i.test(scene2.title)) scene2.type = "combat";
  else if (scene2.npcs.length > 0 && /camp|farewell|debrief|meeting/i.test(scene2.title)) scene2.type = "character";
  return scene2;
}
function normalizeTitle(s) {
  return s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}
function resolveExitTargets(scenes) {
  const norm = scenes.map((s) => normalizeTitle(s.title));
  scenes.forEach((s) => {
    s.exits.forEach((ex) => {
      if (ex.targetSceneId || !ex.branchLabel) return;
      const label = normalizeTitle(ex.branchLabel);
      if (!label) return;
      let idx = norm.findIndex((t) => t === label);
      if (idx === -1) idx = norm.findIndex((t) => t.includes(label) || label.includes(t));
      if (idx !== -1) ex.targetSceneId = scenes[idx].id;
    });
  });
}
function compileModule(markdown, name = "Untitled Module", sourcePath) {
  const inlineEdges = [];
  const rawScenes = splitScenes(markdown);
  const moduleId = uid();
  const raws = rawScenes.map((rs) => compileScene(rs, inlineEdges));
  const withIds = raws.map((r) => ({ ...r, id: uid() }));
  resolveExitTargets(withIds);
  const scenes = withIds.map(
    (r) => migrateScene({
      id: r.id,
      moduleId,
      title: r.title,
      subtitle: r.subtitle,
      type: r.type,
      blocks: legacyToBlocks(r),
      enemies: r.enemies,
      exits: r.exits,
      tags: []
    })
  );
  const module3 = {
    id: moduleId,
    name,
    scenes,
    sourcePath,
    tierTables: [],
    schemaVersion: CAMPAIGN_SCHEMA_VERSION
  };
  return { module: module3, inlineEdges, warnings: lintModuleV2(module3) };
}

// Toryggs legacy/Adventure modules/choice gate 3/build_return_session.ts
var root = "C:/Users/fbrown/Projects/Frogs-5-skyrim";
var dir = (0, import_node_path.resolve)(root, "Toryggs legacy/Adventure modules/choice gate 3");
var read = (p) => (0, import_node_fs.readFileSync)((0, import_node_path.resolve)(dir, p), "utf8");
var approved = read("The Bleeding Stair - Return Session.md");
var sourceDirector = read("GAELEN_CONVERSATION_DIRECTOR.html");
var oldSheet = read("FIRE_B_SESSION_RUNSHEET.html");
var sourceNodes = JSON.parse(sourceDirector.match(/const NODES = (.*);\r?\nconst BEATS/)[1]);
var seq = 0;
var id = () => `bleeding-return:b${++seq}`;
var b = (kind, data) => ({ id: id(), kind, ...data });
var gm = (text) => b("gmNote", { text });
var alert = (text) => b("gmAlert", { text });
var ra = (...paragraphs) => b("readAloud", { paragraphs });
var say = (speaker, line) => b("spoken", { speaker, line });
var card = (title, ...items) => b("card", { title, items });
var stop = (text) => b("stop", { text });
var jump = (description, target) => b("exit", { description, targetSceneId: `bleeding-return:${target}` });
var choice = (prompt, options) => b("choices", { prompt, options: options.map(([label, blocks]) => ({ id: id(), label, blocks })) });
var scene = (key, title, subtitle, blocks, kind = "scene") => ({ id: `bleeding-return:${key}`, moduleId: "bleeding-return:tonight", title, subtitle, kind, type: kind === "combat" ? "combat" : kind === "conversation" ? "social" : "set-piece", blocks, enemies: [], exits: [], tags: ["Fire B", "return-session"], schemaVersion: 2 });
var htmlText = (s) => s.replace(/<[^>]+>/g, "").replace(/&mdash;/g, "\u2014").replace(/&rarr;/g, "\u2192").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").trim();
var paras = (s) => [...s.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlText(m[1]));
var escapeHTML = oldSheet.match(/<div id="cm-escape">([\s\S]*?)<div class="gm-note">/)[1];
var escapeParagraphs = paras(escapeHTML);
import_strict.default.equal(escapeParagraphs.length, 3);
var escape = () => ra(...escapeParagraphs);
var module2 = compileModule(approved, "The Bleeding Stair \u2014 Tonight \xB7 Gaelen at the Root \xB7 Reviewed").module;
module2.id = "bleeding-return:tonight-reviewed";
module2.badge = "23 NOVEMBER \xB7 RETURN SESSION";
module2.navTitle = "RECAP 01\u201309 \u2192 PICKUP \u2192 LIVE ROOM \u2192 ENDING";
module2.description = "Start at 01. Read the approved recap, reconcile the saved fight at 10, then run 11\u201314. Gaelen answers; Jasper fights; the party chooses.";
module2.sourcePath = (0, import_node_path.resolve)(dir, "The Bleeding Stair - Tonight.module.json");
module2.scenes.forEach((s, i) => {
  s.moduleId = module2.id;
  s.id = `bleeding-return:recap-${i + 1}`;
  s.exits = i < 8 ? [{ id: id(), description: "Continue the recap", targetSceneId: `bleeding-return:recap-${i + 2}` }] : [{ id: id(), description: "Check the existing fight before resuming", targetSceneId: "bleeding-return:pickup" }];
});
module2.scenes[0].blocks = module2.scenes[0].blocks.filter((x) => !(x.kind === "gmNote" && x.text.includes("currently contains the approved re-establishment only")));
module2.scenes[8].blocks = module2.scenes[8].blocks.filter((x) => !(x.kind === "gmNote" && /still to be built|still need to be built|Keep the combat audit beside/.test(x.text)));
var tempoItems = [
  "Roll d20 at the START of EACH character\u2019s turn, against the current weather zone. This die sets actions, not success. Do not roll once for the whole round. Jasper uses his purchased personal Tempo instead.",
  "Frozen: 0 actions. Dragging: Major OR Minor. In Step: 1 Major + 1 Minor. Quickened: normal +1 Minor. Unmoored: one full extra turn immediately after this one. Resolve the extra turn without recursively rolling another Tempo die (tonight\u2019s explicit anti-loop ruling). Bonus/Free/Reactions do not multiply.",
  "Zone 3: 1\u20134 Frozen; 5\u20138 Dragging; 9\u201312 In Step; 13\u201317 Quickened; 18\u201320 Unmoored. Hidden alarm approximately 6 minutes.",
  "After one anchor falls, Zone 2: 1\u20133 Frozen; 4\u20137 Dragging; 8\u201313 In Step; 14\u201318 Quickened; 19\u201320 Unmoored. Alarm approximately 10 minutes.",
  "After two fall, Zone 1: 1\u20132 Frozen; 3\u20135 Dragging; 6\u201315 In Step; 16\u201319 Quickened; 20 Unmoored. Alarm approximately 15 minutes. At three, the ritual is disrupted; end this working\u2019s weather. If Jasper still attacks, keep initiative with ordinary action economy.",
  "At Zone 3, natural 1 or 20 also rolls d20 horror: 1\u20134 this turn\u2019s attack/spell resolves at the start of your next turn; 5\u20138 damage already landed last round (if target already acted since, stagger it now instead); 9\u201312 echo-step 15 feet toward your position last round; 13\u201316 act twice now, lose next turn; 17\u201320 reroll initiative at this turn\u2019s end. Mark delayed actions/turn loss visibly. Do not retroactively erase a completed action.",
  "The alarm changes WEATHER, not initiative or everyone\u2019s actions immediately. Describe a new visible temporal effect, reset at the current zone\u2019s interval, and keep start-of-turn rolls. Pause the alarm during rules lookup, recap, breaks, and real-world confusion.",
  "Tide-shard bearers choose their weather result. Called shot Very Hard (-6), or a Sunder specifically targeting the graft, can break it; death also breaks it. Then that bearer rolls normally. Jasper\u2019s bespoke paid Tempo is specified on his card; do not silently replace it with a free generic cheat.",
  "Aging remains part of the mountain: Zone 1 Frozen/Dragging hours, In Step about a day, Quickened several days, Unmoored weeks; Zone 2 doubles and Zone 3 quadruples. Keep the already-played table\u2019s aging scale if it differs. Alfonso accrues rust, not biological aging. Do not explain Bjorn\u2019s exception or reset Mila to a child."
];
var jasperItems = [
  "PICKUP: his second turn is finished. Daedra Flesh active: physical DR50 / spell DR51. HP1000 and FP30 are BUILD maxima/starting stock, NOT recovered current totals. Enter his player\u2019s saved totals. Remaining potions: two restore16FP; four restore16HP, but Burning Heart prevents external HP healing. Master of Elements already activated/spent; track its remaining one-round benefit.",
  "Might4 / Agility6 / Magic19 / Guile12. Hollow Heart: each enemy starting a turn within15ft loses2FP; Jasper gains those FP without a cap. No invented FP gain for creatures that have no FP left.",
  "Start of Jasper turn, choose ONCE: 1x = 1Major+1Minor free; 2x = 2Majors+2Minors,10 irreducible HP; 3x = 3+3,20HP, Hard(-4) all rolls; 4x = 4+4,30HP, Very Hard(-6) all rolls and lose next Major. Following a4x turn he is capped at2x. Pay HP first, may not reduce him to0. Reactions/Bonus/Free never multiply.",
  "Incinerate: Major,7FP,13fire to one target + Burning3 at start of next3 turns. Lightning Bolt: Major,1FP,3shock +4FP drain. Fireball: Major,4FP,10primary /5 to others within20ft, Burning1 for3turns. Add Necromage+2 harmful damage only against undead.",
  "Fire Storm: Major+Minor,16FP; centered on JASPER, excludes caster;31fire within30ft, half to50ft, Burning2 for2rounds. Tonight\u2019s explicit rounding ruling: outer band15 before target modifiers. Last session\u2019s remote center, exempt Mila/anchors, and double-target Incinerate remain completed exceptions, not free universal targeting rights.",
  "Ash Shell: Major4FP, target resists Might with Disadvantage from Stability; failure encased2rounds, unable to act and immune to damage. Ash Rune: Major10FP to nearby surface; next enemy approach triggers same shell/resistance. Paralyze: Major10FP, Might resistance with Disadvantage; failure loses next turn.",
  "Bound Needle Swarm: Bonus5FP to summon (already summoned). Major Magic roll,30ft,8fire and pull10ft. Lodged needle removed with Minor; Jasper may yank a lodged target10ft with Minor. Recall Free. Davinia\u2019s previous needle was pulled OUT; do not restore it.",
  "Two separate absorptions: Atronach Stone automatic once/combat; Master Alteration once/encounter requires Magic success, refunds BASE FP. Mark separately. Unmaking adds: original caster loses access to that spell this encounter, takes fire equal to its FP cost, and is Staggered (lose next Major); Jasper gains one zero-FP cast. Tonight\u2019s action ruling: that stolen spell uses its normal action slot; \u201Cfree\u201D is FP, not a new Bonus action. A successful Unmaking allows a Bonus needle attack at its caster.",
  "Daedra Flesh: Major25FP, replaces Ebonyflesh, not another layer. Dragonhide: Major25FP, +10DR for3rounds, would reach60physical/61spell. Not cast yet. Stability: Disadvantage on resistance against his Alteration. Magic Resistance+1spellDR is permanent, even when flesh ends.",
  "Ancestor\u2019s Wrath (players guide:65): once/adventure, lasts3 rounds. Each enemy hitting Jasper in melee takes1 fire and catches fire for2 more damage at the start of its next turn. No FP cost specified. Activation uses the app\u2019s racial Bonus category; do not substitute a proximity aura. Avoid Death: first0HP\u21925HP conscious, once/adventure, noFP. Second0HP: his player\u2019s last words, then death. No added villain actions, phase bars, or Legendary multiplier.",
  "Guest player chooses Jasper\u2019s words, targets, and decisions. His intended objective is lethal; protect the anchors when disruption is imminent, protect Gaelen if directly threatened, otherwise hunt a decisive target. Gaelen never orders an attack. Breaking3anchors does not automatically kill Jasper."
];
module2.scenes.push(scene("pickup", "10 \u2014 Restore the fight, not the defaults", "GM setup while play remains paused. Ten-minute opening ends here.", [
  alert("Do this BEFORE starting the alarm or giving anybody an action. No Deploy Encounter or Reset: this is an existing fight. The on-screen anchor maxima are templates, not recovered saves."),
  ra("Before we move again, let\u2019s check where everyone is standing and what is left on your sheets."),
  card("The exact pickup", "Jasper completed his SECOND turn: Fire Storm on Saijah/Ylva, Lightning Bolt on Davinia (4FP drain), Incinerate on Saijah/Ylva, final move. Preserve those completed rulings. Resume the existing initiative; Orion appears next from the sequence, not an explicit final declaration.", "Davinia is fronting, Ebonyflesh active. Two telekinetic glove charges spent. Bjorn has the TWO-FACED sword, not Omega. Orion\u2019s horn was diagnostic: there is NO established party buff.", "Alfonso\u2019s obsidian skeleton scattered in the last blast; Minor Action to reform remains. Mila HP4, DR24 (16armor+8flesh) was expressly accepted: preserve it. Esbern remains outside on watch. Nobody teleports into this scene.", "Nora\u2019s apparent downing was corrected at the table after recalculating DR17 against15. She is safe; exact HP unrecovered. Her proposed racial defense was not clearly spent. Use the final table correction, not the early narrative sentence."),
  card("Recover the numbers without inventing a save", "Ask players to read their OWN saved HP/FP/conditions and positions; ask Jasper\u2019s player for his saved dashboard totals. These are the only setup questions needed. Keep active durations and remaining inventory. Do not retrocharge untracked Tempo HP costs or refill everyone.", "One anchor damaged; all others have no recorded direct damage. Certain net damage33. Depending on collision/sword interpretation the damaged anchor could have233,243,or253HP. None is a recovered total. Use actual saved/table tally if present.", "If the damaged-anchor tally genuinely cannot be recovered: explicitly offer243HP as the reconstruction (32 bypass+14 collision+10 sword+1Ylva), obtain table assent, and log RECONSTRUCTED. It is not a secret canon correction. Identify which map anchor this is, then enter it in the live tracker.", "Unknowns: exact map squares, most HP/FP, remaining Invisibility and clock interval. Resolve from players\u2019 sheets/map before play; no invented full-health defaults. Mark any mutually agreed reconstruction so the next record does not call it recovered."),
  gm("Tonight\u2019s shape: approved recap \u2192 GEAR asks for a concrete investigation \u2192 resume combat/talk together \u2192 earned disruption OR their chosen alternative \u2192 immediate human aftermath. Conversations are free short exchanges, not a compulsory ceasefire or bonus combat turn."),
  jump("Start the live room", "live"),
  jump("Open combat controls", "combat")
]));
module2.scenes.push(scene("live", "11 \u2014 The room moves again", "One short live opening, then the players act. GEAR\u2019s dilemma becomes actionable.", [
  gm("GEAR wants evidence of the Dwemer-related mechanism. Study does not mean joining the Dawn. Keep his actual turn and scanner resources; do not force a ceasefire or decide the party\u2019s answer."),
  ra("Gaelen\u2019s hand turns the shard. Red light travels along the floor channels into the cracked stone at the center. Around the array, the robed figures keep their stations. GEAR\u2019s lenses turn between the damaged anchor and the one beside it."),
  say("GEAR", "I need a record of this working before it is destroyed. One anchor while it is operating. One after it breaks. Will you give me time to compare them?"),
  stop("Look at the table. Let them answer and choose what they actually do. GEAR has requested study, not conversion. Do not answer for Davinia/Ismara or appoint a player as his owner."),
  choice("Their answer to GEAR", [
    ["They give him a concrete opportunity", [say("GEAR", "I will begin with that one. Please leave it intact until I finish the reading."), gm("Point to an actual intact anchor within60ft and line of sight. On GEAR\u2019s turn he spends Major+6FP for the intact scan; record INTACT DATA. He can do this while they attack a different anchor. He then needs one broken anchor scan, Major+6FP, and a retrieved obsidian fragment. Minor to pick up at reach; ally may hand it over. Those two scans and sample are tonight\u2019s new study procedure, not old canon. They do not sustain or strengthen the ritual. No PC must join the Dawn."), gm("When the first reading completes, say what he actually measures: the five anchors hold distinct notes; the channels draw them into one harmonic at the root. The broken reading records how that connection releases. His scanner also reveals anchor DR10 and remaining integrity; next ally attack against its scanned target has Advantage. Use actual tracker integrity, not a fresh300."), jump("Track the study and fight", "combat")]],
    ["They promise answers elsewhere", [say("GEAR", "What will we examine there?"), gm("Hear the plan. A named experiment/site/material is a concrete alternative. \u201CWe will help later\u201D has already failed him; do not rerun the same persuasion roll or manufacture a promise on their behalf. He asks for an observable next step. No automatic loss of GEAR on a timer."), jump("Keep the room live", "director")]],
    ["They refuse or destroy the chosen anchor", [say("GEAR", "Then I will record what remains."), gm("He may scan another intact anchor if one exists, or take partial broken data if all are gone. Missing the complete comparison means the full officiant reward is not yet earned. His decision to remain or leave comes from the actual conversation, not a hidden loyalty meter. Allow repair of the opportunity before the last usable evidence disappears."), jump("Continue the fight", "combat")]]
  ]),
  card("What the completed study earns \u2014 GM-only until he has it", "Two readings (intact + released) and actual sample \u2192 GEAR acquires the harmonic understanding to perform the False Dragonborn soul-carving HIMSELF when the party acquires Mehrunes\u2019 Razor. This is the GM\u2019s approved alternate officiant route, not merely a clue or a substitute weapon.", "He still needs the actual Razor, a Lorkhan-touched site, and a willing participant\u2019s defining renunciation. Costs remain. Tonal Resonator is NOT an extra prerequisite for this route. Study does not prove what happened to all Dwemer, reveal his own core, cure Alfonso, or solve Orion/Davinia\u2019s separate arcs."),
  jump("Gaelen responds to their actual next move", "director")
]));
var nodes = Object.entries(sourceNodes).map(([key, n]) => ({ id: key, group: n.g, title: n.title, intent: n.intent, aim: n.aim, must: n.must, anchors: n.anchors?.map((a) => ({ text: a.t, source: a.src, ref: a.ref })), info: n.info, perf: n.perf, replies: n.replies, room: n.room, points: n.points, next: n.next || [] }));
var node = (key) => nodes.find((n) => n.id === key);
node("hub").info = ["Player acts \u2192 answer that person \u2192 one physical ritual beat \u2192 let the player respond. Combat keeps its established initiative. A spoken exchange does not buy another attack or silently suspend Jasper.", "Use a fresh angle on an established argument, rather than repeating the opening speech. The recap has restored the history. Ask what the player proposes NOW. You do not need to deliver every node in order."];
node("welcome").title = "Already played \u2014 entrance";
node("welcome").must = ["Do not replay the entrance or Jasper reveal. The recap has already restored them. Return to the hub."];
node("davinia").aim = "Davinia is fronting at pickup. Address whoever actually speaks; never switch her to Ismara for convenience.";
node("davinia").info.push("Her defense was already framed as self-protection; Gaelen answered with her sacrifices for friends. Now ask whether she wants to keep paying that cost, rather than repeating the accusation. Her patron conversation remains private.");
node("alfonso").info.push("Alfonso already accepts the diagnosis but rejects change without his name on it. Treat that as an offered condition: ask what he would change in the working. Do not reset him to \u201Cyou moved your soul\u201D as though he never answered. Agreement on methods is not consent to the whole Unmaking.");
node("gear").info.push("Concrete study procedure is in11 and in the combat card: intact reading, released reading, sample. Earned reward: future Razor officiant. He can study while opposing the ritual. Do not turn every request for data into a defection.");
node("varon").info.push("Varon\u2019s request that Alfonso treat his chronic pain already occurred privately; do not expose it as party knowledge. Saijah can intervene through their actual relationship; Alfonso can offer the treatment he already promised. Hear the offer before judging his decision.");
node("orion").info.push("This personal pitch has not yet landed in recorded play. Address the visible claims/ring, not a public list of his private agreements. Do not promise Gaelen can individually sever the ring. Nora asks Orion what he wants, not explains tonal architecture to him.");
node("bjorn").intent = "Mable, bereavement, and the people beside him.";
node("bjorn").info.push("Never name a late wife or the reason for his rejuvenation. Never claim the ritual resurrects Mable.");
node("mila").anchors = [];
node("mila").info.push("Route her concrete question to the PC she is beside: does Mable come, do we remember, who looks after us? Give the player the response before Gaelen answers any follow-up.");
node("esbern").room = "Esbern remains outside on watch unless a player actually brings him in. Do not stage a new interruption or anchor attack through him from off-screen.";
node("esbern").info = ["He is a Blade; not recruitable by Gaelen. If brought in, he can urge opposition. His actual action still occurs in initiative, not as a compulsory authorial veto."];
node("question").room = "One Dawn member keeps adjusting the nearest anchor. Esbern remains outside.";
node("ritual").info = ["Five anchors300HP/DR10. Three down disrupts. Every down weakens weather. Counter-note Major, HardMagic(-4),100 to one anchor ignoringDR.", "Combat already active. Touching an anchor is not permission to restart initiative. The alarm is weather, not an instant ritual-completion clock."];
node("jasper").must = ["Jasper has already revealed himself; Davinia recognized him. Let the guest player answer now. No second reveal."];
node("combat").must = ["Quiet Wish, once, overheard by a PC physically nearest Gaelen while attention is on Jasper: \u201CI want it to be perfect. Please... let it be perfect.\u201D", "At3anchors down run the exact escape in the combat trigger. The ritual is disrupted; surviving defenders are not automatically dead."];
node("agree").info.push("Agreeing verbally does not end initiative: ask each player\u2019s physical action, then ask Jasper\u2019s player how he responds. No auto-truce or compulsory PC civil war. Rescue/withdrawal can remain choices.");
node("refuse").info = ["The refusal already happened. Keep the current initiative. Gaelen accepts the current answer and continues his work; he does not restart combat or receive a new attack."];
var director = { npc: "Gaelen", title: "What did the player just do?", mustSay: ["Quiet Wish, once, mid-fight: \u201CI want it to be perfect. Please... let it be perfect.\u201D", "Escape at3anchors down \u2014 exact text in the combat trigger."], mustSayNote: "The welcome and reveal are already played. Other voice anchors are optional, not a monologue checklist.", always: ["Sincere. Answers the person who speaks. Gives a true objection its due.", "Keeps working. Never lies, threatens, attacks, or retaliates.", "Care is real on altered non-mortal architecture; never hollow, emotionless, secretly pretending, or a mask about to crack.", "Cannot promise separate selves or memories survive. Let that objection stand.", "Jasper and the assistants choose their allegiance; Gaelen does not own them."], beats: JSON.parse(sourceDirector.match(/const BEATS = (.*);\r?\nconst GROUPS/)[1]), groups: [{ id: "start", label: "Live loop" }, { id: "talk", label: "Their argument" }, { id: "person", label: "Whose stake?" }, { id: "exit", label: "Action or outcome", exit: true }], hubNodeId: "hub", startNodeId: "hub", personalNodeId: "personal", nodes };
module2.scenes.push(scene("director", "12 \u2014 Gaelen: live conversation director", "Answer the current player. Restore pressure through the choice in front of them.", [
  alert("This is the live room, not a second entrance. The objective is the working. Each player can still negotiate, examine, fight, stop, or leave. Do not deliver every pitch as a roster."),
  ra("Gaelen keeps one hand on the anchor. He turns his face toward the person speaking."),
  b("director", { director }),
  card("The remaining live arguments", "ORION: claims on his body and will; offer of freedom is newly personal. Nora\u2019s stake is whether he chooses freedom she can share. Ask her question through Orion, never give her his deduction.", "ALFONSO: he has already stated his authorship condition. What part does he want his name on? Gaelen can take an actual alternative seriously. Varon\u2019s treatment promise makes his power to change someone immediate.", "DAVINIA: chosen sacrifice vs what is taken from her. She is at the surface now, with Ismara\u2019s private influence still private. A PC may raise consent and personhood; do not declare a resolution.", "SAIJAH: healing replaces living material, but does that authorize abolishing the conditions for life? Her refusal of Hircine already happened. Varon\u2019s body and pain make the cost personal without replaying the doorway.", "GEAR: concrete knowledge, not a new purpose. The party can preserve evidence while stopping the working. Let them invent the practical solution.", "BJORN/MILA: individual memory and care expose what Gaelen cannot guarantee. YLVA: already stayed with Alfonso; do not reroll her loyalty just to replay an argument.", "Gaelen\u2019s admission that memory/separate selves may be lost is an honest limit, not a lie-detector win or instant ideological conversion. He may listen and still proceed."),
  jump("Back to the fight and study", "combat"),
  jump("They change sides, negotiate limits, or leave", "endings")
], "conversation"));
var assistantItems = [
  "TONIGHT\u2019S COMPLETED PREP, not recovered names/builds: four station keepers (six presences total with Gaelen/Jasper). Preserve actual map pieces if the GM placed a different number. Might18 / Agility16 / Magic14 / Guile8; HP160 each, DR16, FP0. MasterTL1 row is already scaled: do not multiply again.",
  "Each normally has1Major+1Minor, modified by chosen mountain Tempo while graft intact. They use their Major maintaining their actual station; this does not heal anchors, increase theirDR, or add a secret countdown. Minor moves/repositions. A keeper forced off station can fight but cannot also maintain it.",
  "Ritual tool: Major, reach5ft, own Might roll,33physical before targetDR. No spells, infiniteFP, automatic grapples, AoE, or free parries have been added. They use it against someone physically reaching the station or attacking them, not roam hunting children. Jasper is the mobile lethal threat.",
  "Interpose (tonight\u2019s explicit implementation): once between own turns, Bonus, keeper must already be within5ft of the anchor and physically between the attack and its target. Take that ONE hit instead, using ownDR. No teleportation or compulsory interception of a tone/AoE/attack that does not cross the keeper. A party can move, draw them out, control them, or choose another anchor.",
  "A station keeper incapacitated, shelled, forced away, or choosing to stop cannot interpose. Display the vacated station. Their choice can change through play; no \u201Cmindless\u201D immunity to ordinary influence. Spoken assurance alone does not switch their allegiance.",
  "Their tide graft can be targeted Very Hard(-6) or by a Sunder aimed at it. On destruction the bearer rolls the current weather normally. Once the working collapses, the special station obligation ends; ask for surrender/withdrawal, resolve actual hostility, and do not auto-kill survivors."
];
module2.scenes.push(scene("combat", "13 \u2014 The working: live combat and study", "Anchors first. GEAR data second. Speakers remain in the same room.", [
  alert("ENTER THE AGREED PICKUP VALUES BEFORE PLAY. Fresh300 bars are template maxima, NOT a saved game. The damaged anchor is not identified in the transcript. Do not press Reset or Deploy. In the tracker buttons, damage is NET afterDR; \u2212100 is Orion\u2019s bypass, not a generic attack."),
  ra("The crack in the damaged shard shines red. The channels from the other anchors still meet beneath Gaelen\u2019s hand. Each time he turns the obsidian, the note under the floor changes."),
  b("combat", { combat: {
    title: "Anchors \xB7 current state \xB7 GEAR\u2019s evidence",
    objective: "Break3of5 anchors to disrupt. All5 staunch the remaining array. Gaelen talks; Jasper fights; assistants keep their stations. Existing wounds and actions persist.",
    statusFields: [["pickup", "Pickup verified", "NO \u2014 enter the table\u2019s save first"], ["zone", "Current weather", "Zone3; change after each anchor"], ["jasper", "Jasper currentHP / FP", "Enter his saved totals \u2014 maxima are not current"], ["gear-intact", "GEAR intact scan", "Not yet"], ["gear-released", "GEAR released scan", "Not yet"], ["gear-sample", "GEAR fragment recovered", "Not yet"], ["quiet", "Quiet Wish", "Not yet overheard"], ["clock", "Unopposed work / alarm", "Alarm paused during recap; no recovered remainder"], ["stations", "Station state", "1active /2active /3active /4active"], ["reconstruction", "Agreed reconstructions", "Record any reconstructed numbers here"]].map(([key, label, initial]) => ({ id: `return-field:${key}`, label, initial })),
    trackers: [{ id: "return-anchors", title: "Anchor integrity \u2014 net damage", description: "Max300 each, DR10. Identify the damaged one and ENTER its agreed remaining integrity before resuming. Source possibilities233/243/253; none is a recovered save.", targets: ["A", "B", "C", "D", "E"].map((x) => ({ id: `return-anchor:${x}`, label: x, maxHp: 300 })), quickDamage: [1, 10, 100], threshold: 3, thresholdText: "WORKING DISRUPTED \u2014 run escape ONCE. Surviving Jasper still gets his own decisions.", triggerBlocks: [escape(), gm("Mark escape delivered once. Gaelen falls back toward the Eldergleam; the party does not receive that location as new omniscient knowledge. End the ritual weather, keep active defenders in initiative. All5down staunches the remainder. Do not replay this escape at4or5."), jump("After defenders are resolved", "aftermath")] }],
    tierNote: "Roll current character\u2019s turn manually. No tierTableId is bound: Advance round must NOT assign a single Tempo to everyone. Full zone/horror card is immediately below.",
    cards: [{ id: "return-jasper-card", title: "Jasper \u2014 guest player", controller: "player", items: jasperItems }, { id: "return-assistants-card", title: "Dawn station keepers \u2014 GM", controller: "gm", items: assistantItems }, { id: "return-gear-card", title: "GEAR \u2014 live study", items: ["On GEAR\u2019s actual turn: intact scan Major,6FP,60ft line of sight. Released-anchor scan another Major,6FP. Retrieve an obsidian sample at reach with Minor or accept one from an ally. Study can happen during the fight.", "Record all three evidence fields. Spend12FP from his current pool. If insufficient, he reports the shortage; use an actual recharge or another agreed solution, not a refill.", "The party can attack a different anchor during his scan. Intact data remains after that anchor breaks. A released scan after disruption is valid. If every intact anchor is lost first, retain partial data without the full officiant unlock.", "Scanner benefit: announce actual integrity/DR; next ally attack against that target has Advantage. The study neither repairs nor accelerates the working. Reward: competence for the future Razor procedure, not the answer to the Dwemer disappearance."] }, { id: "return-gaelen-card", title: "Gaelen \u2014 never an attacking combatant", items: ["Answers one PC and keeps working. Quiet Wish once, when a nearby PC can overhear while attention is on Jasper. No attacking spell, Nymic Scream, summons, or old Eldergleam combat phases.", "If hit: HP40,FP35; DR22 physical/23 spells; Might8,Agility17,Magic21,Guile15. Start-turn regeneration5; Burning doubles it; Frost or Saijah\u2019s Purifying Strike stops next regeneration. First0: Avoid Death\u21925. Cornered, he attempts early phase; resolve an actual player counter.", "Early escape before three anchors leaves the working active. Use the early escape ending, not the third-anchor paragraph. If players earn his death, it stands."] }],
    triggers: [{ id: "return-quietwish", condition: "Nearest PC can overhear Gaelen while attention is on Jasper \u2014 once", blocks: [say("GAELEN", "I want it to be perfect. Please... let it be perfect."), gm("Said to himself over the work. Neither a plea to the PC nor a mask cracking. Give the table the line and let them interpret.")] }, { id: "return-gear-earned", condition: "GEAR: intact reading + released reading + actual sample all recorded", blocks: [say("GEAR", "The comparison is complete. I can reproduce the harmonic sequence."), gm("Deliver the earned future-procedure payoff when they can hear him. The Dwemer disappearance is not solved."), jump("Show the earned reward and costs", "gear-reward")] }, { id: "return-jasper-death", condition: "Jasper reaches0HP", blocks: [gm("First time: Avoid Death\u21925HP, conscious; mark spent. Second time: give his player last words, then read."), ra("The fire in the hole in his chest gutters and goes out. He is still warm when he falls."), gm("Actual death only, not surrender, Ash Shell, or a voluntary stop. Resolve remaining effects separately.")] }, { id: "return-saijah-zero", condition: "Saijah reaches0HP \u2014 conditional Hircine pressure", blocks: [jump("Open the0HP offer, not the doorway replay", "hircine")] }],
    enemies: []
  } }),
  card("Tempo at this point of use", ...tempoItems),
  card("Net damage, counter-tone, and common actions", "Subtract the target\u2019s DR from EACH ordinary hit. Add flat bonuses first; combine \xD72 + \xD72 as \xD73, never \xD74. Natural1 critical; below own TN succeeds; equal TN succeeds with complication; above fails; natural20 catastrophe.", "Orion\u2019s counter-note: Major, Hard Magic(-4), 100 damage to one anchor ignoring DR. Tonight\u2019s explicit range completion:60ft, line of sight. Failure spends the action; equality retains success with an actual complication.", "Movement, drawing a weapon, drinking a potion: Minor. Alfonso\u2019s reform: Minor. Bracing and perks use the actual character sheet. No free healing or long rest during the pause. Suggesting a plan does not perform it.", "Invisibility:3 rounds or until attacking, casting, or interacting with an object. Unseen movement still leaves noise and tracks. It does not automatically grant Hidden or a hidden critical. Use the character\u2019s actual Sneak result, awareness, and perks.", "Keep PC/NPC actions distinct. Pause weather for rules lookup or confused state, not actual voluntary time passing."),
  card("If everyone stops opposing the working", "Weather alarms do not complete the ritual. During active opposition, the fight decides. If all opposition truly stops, advance the existing physical beats: sap at base \u2192 halfway \u2192 tops and lock. Do not replay entry.", "Tonight\u2019s explicit clock completion: each unopposed round advances one beat. Before the last beat, show sap near the tops and a held note, then ask for actions. Actual help advances work; paused clarification does not. Renewed interference resumes initiative and interrupts unopposed progress.", "At the lock, run the completion ending. No announcements of GM clocks or unseen refugees. The warning is physical, not a surprise penalty for roleplaying."),
  jump("Respond to a player\u2019s argument", "director"),
  jump("Choose the actual outcome", "endings")
], "combat"));
module2.scenes.push(scene("hircine", "14 \u2014 Only if Saijah reaches zero", "The later 0HP offer from the existing runsheet. Private voice; no automatic transformation.", [
  gm("The doorway offer was already refused. This later trigger comes from the September28 runsheet\u2019s cm-hircine section. Read privately to Saijah\u2019s player only at0HP. Normal rescue opportunities remain; talking does not consume an ally\u2019s chance to heal her."),
  ra("The noise in your skull stops. A voice you know speaks in your head."),
  say("HIRCINE", "Little sentinel. See how quiet it gets? I can make it stay like this."),
  gm("Price: the Hawk Talon. Let her ask, refuse, or accept. No forced yes or automatic Ylva conversion. If she asks the terms, give the actual offer below before resolving consent. No promise of resurrecting Mable."),
  choice("Saijah\u2019s actual choice", [
    ["Refuses", [gm("He withdraws. She remains at0 under the normal rules; allies may still heal her. Kynareth\u2019s altar remains available. No extra damage for refusal."), jump("Continue live initiative", "combat")]],
    ["Accepts the Talon trade", [gm("Record consent. Migraine silenced, including the Kynareth channel. Skooma no longer worsens addiction. Permanent+2 Might and razor beast claws. Talon becomes a hunting trophy: once/encounter Mark Quarry grants her and allies+2 damage against the marked target. Later Ylva blood-awakening is NOT played now. Kynareth altar branch closes."), gm("Tonight\u2019s explicit completion of previously unfilled numbers: rises at1HP; claws base4 slashing before legal bonuses; marking uses Minor,60ft line of sight. These are new preparation, not recovered canon. No full heal or automatic Alpha form."), jump("Resume with her actual new state", "combat")]]
  ])
]));
var lock = () => ra("The sap reaches the tops of the three keystones. The shards ring together, one note, held.", "The red light in the floor goes white. The root splits along every black crack at once. Across the chamber a Dawn member lifts a hand to her face, and the gesture happens again, and again.", "Gaelen takes his hand off the anchor. Fire rises around him from the floor. When it drops, he is gone.");
module2.scenes.push(scene("endings", "15 \u2014 What ending did they actually reach?", "Choose the physical result, not the answer the prep hoped for.", [
  choice("Actual outcome", [
    ["Three anchors down", [escape(), gm("Deliver escape ONCE if it has not already triggered. Weather ends; Gaelen phases. Jasper and surviving assistants remain actors. Resolve continued attacks or surrender before quiet aftermath. No automatic Jasper death."), jump("Defenders resolved", "aftermath")]],
    ["All five down", [ra("The final shard breaks. The last red channel dims, and the black sap draws back into the fissure beneath it."), gm("Gaelen already phased at3; do not replay escape. All5 staunches the array. Eldergleam corruption continues. Resolve Jasper if still active."), jump("Take the aftermath", "aftermath")]],
    ["They corner Gaelen before disruption", [ra("Gaelen releases the shard. His arm shifts a fraction ahead of his body. He steps across the red channel, and his outline draws out behind him."), gm("He attempts early phase. Resolve an actual player counter before declaring escape. If he escapes, the working remains active. If they earn his death, record it. HP40; DR22/23 spells; regen5; first0 Avoid Death\u21925. Frost/Purifying Strike stops next regeneration; Burning doubles it. He never attacks."), jump("The remaining ritual still matters", "combat")]],
    ["They negotiate or choose to help", [gm("Ask EACH player what they physically do, then Jasper\u2019s player how he responds. One speaker cannot consent for everyone. Gaelen must actually accept terms requiring paused work; fighters must actually accept a truce. Support a feasible new solution beyond these listed endings."), gm("GEAR can study without joining. Varon can seek relief without becoming party property. Bjorn protects Mila. Ylva stays with Alfonso unless play changes that. Esbern remains outside. Gaelen cannot promise memory or separate selves survive. If help or standing aside lets the working finish, use warned unopposed beats."), jump("Return to live negotiation", "director"), jump("If the warned working completes", "completion")]],
    ["They withdraw", [gm("Gaelen does not pursue. The Dawn protects its stations. Jasper\u2019s player chooses his response; do not force a truce through him. Extract wounded companions using actual actions. The bronze entrance has no newly invented magical lock."), ra("The bronze doorway opens back into the vault. Behind you, the anchors hold their note. Red light runs through the channels toward the root."), gm("Leaving does not destroy the working. With nobody opposing it, the warned sequence completes. Preserve actual survivors, GEAR\u2019s earned data, and Mable\u2019s burial obligation. No FireB completion award."), jump("Consequences if it completes", "completion")]],
    ["Some or all PCs fall", [ra("You are down. From where you are lying, this is what you can see."), gm("Describe ACTUAL standing actors and locations. Esbern is not suddenly inside. Allies can rescue, fight, or withdraw. Downed PCs do not mean an instant TPK. Capable opposition prevents automatic ritual completion. If all PCs truly die, continue the campaign with new Lanterns and real consequences, not an automatic rescue."), jump("If actual opposition ends and ritual completes", "completion"), jump("If survivors keep fighting", "combat")]]
  ])
], "endings"));
module2.scenes.push(scene("completion", "16 \u2014 If the working completes", "Failure has a physical picture and lasting consequences. Not an omniscient clock announcement.", [
  gm("Read only when the working finishes. If the party has left, describe what reaches their actual view/hearing instead of the inside gestures below."),
  lock(),
  gm("Established failure: Tower corruption worsens and spreads. Greybeards are cut off or fall; Way of the Voice closes; Unmaking accelerates. Saijah\u2019s migraine worsens unless her actual Hircine choice silenced that channel. Do not declare every Greybeard dead without playing it. No success AP or sanctuary award."),
  gm("Follow actual survivors. Next-session rumors/refugees and later direct consequences carry the failure. Update the Dagon clock using its campaign rules, without announcing a countdown. GEAR\u2019s earned data persists if he leaves with them. One failed Fire does not automatically end the campaign."),
  jump("If GEAR earned the data and can report it", "gear-reward"),
  jump("Record tonight and stop", "close")
], "resolution"));
module2.scenes.push(scene("aftermath", "17 \u2014 The room after the fighting", "First care for the living, then the relic, evidence, and Greybeards.", [
  ra("The note beneath the floor fades. Black sap has drawn back from the broken anchors. The channels hold a dull red trace between the fragments."),
  stop("Name who is standing, unconscious, captured, or dead. Let players act before speeches. Jasper\u2019s last words belong to his player. Resolve lingering damage and actual healing; no automatic rest."),
  choice("Who do they go to?", [
    ["Nora / Orion", [gm("Use Nora\u2019s corrected actual condition. If Orion approaches, give him the question."), say("NORA", "Are you hurt? Let me see."), gm("Use actual wounds and available healing. If he deflects, let her wait for his answer. No forced reconciliation or public patron exposition."), say("NORA", "Can we take some of those pieces with us?"), gm("Inert shards retain research value, not infinite extra actions. Ownership and sharing belong to the party.")]],
    ["Varon / Saijah / Alfonso", [gm("Varon may ask Alfonso about their private promise. Saijah does not suddenly know the procedure."), say("VARON", "Alfonso. When we get out of here\u2014can we talk about what you offered?"), gm("An agreement records follow-up, not an accomplished cure. Stopping weather did not cure chronic pain. If Saijah approaches, use his scar-touch and place beside her to give her the floor. No forced romance.")]],
    ["Bjorn / Mila / Davinia", [ra("Bjorn sets his borrowed weapon down within reach and takes Mila\u2019s hands, turning them over to look at her fingers."), say("BJORN", "Did you burn yourself again?"), gm("Aim this moment toward Davinia or the PC approaching them. Let that player answer or help. Mable\u2019s remains still await burial. No ancestral armor is awarded from this vault.")]],
    ["Ylva / Alfonso", [gm("Only use the scattered-obsidian description if Alfonso is still scattered. Otherwise she approaches his actual body."), ra("Ylva comes to the scattered obsidian and crouches beside it."), say("YLVA", "Do you need a hand?"), gm("Reform costs Minor if combat still matters. Her acceptance of Alfonso already happened; this is practical help, not another loyalty test.")]]
  ]),
  gm("Success:1AP each ONCE for the completed Fire, not per anchor or fight reset. Record actual loot, samples, and Jasper\u2019s fate."),
  jump("Saijah still chose Kynareth: the altar", "altar"),
  jump("GEAR completed the comparison", "gear-reward"),
  jump("Greybeards and the road out", "greybeards")
], "resolution"));
module2.scenes.push(scene("altar", "18 \u2014 Saijah: the root altar", "The later locked Fire B relic choice, after disruption and only if the Talon trade was refused.", [
  gm("Uses later locked FireB preparation\xA74 and September28 endingA; the older June postponement remains historical. Kynareth communicates through sensation and environment. Wait until the fight ends; do not pause Jasper mid-swing for a cutscene."),
  ra("Air moves across the exposed root. It carries the smell of rain through the sulfur. Moisture gathers on the stone beneath your hand. The hawk talon and feather warm against you."),
  ra("You see stones arranged at the foot of the root. The feather rests on them. Then the image changes, and the talon lies there in its place."),
  gm("That is the offered image, not an action Saijah performed. Let her choose whether and which relic to dedicate. Do not explain the goddess through another NPC."),
  choice("Her dedication", [
    ["Talon \u2014 The Raptor\u2019s Stoop", [ra("The talon settles between the stones. An updraft lifts dust from the floor and runs beneath your arms."), gm("Spirit of the Hawk bonus movement becomes an attack when it ends on an enemy. Normal Major/Minor remain. Tonight\u2019s explicit completion: own Agility attack, base6 physical before legal bonuses/DR, once per own turn using that movement; no extra FP beyond its usual cost. This is NOT a bonus to the next bowshot or another Bonus action. Record the ability and offered relic.")]],
    ["Feather \u2014 Kyne\u2019s Vantage", [ra("The feather turns in the rising air. Dust lifts from the altar and trails toward the upper stonework."), gm("Spirit of the Hawk reposition to high ground grants Advantage on the next attack. Advantage does not add more dice when already granted. Record the dedication; do not also grant Talon power.")]],
    ["She declines or keeps both", [gm("Respect it. Relics remain hers and blank. The breeze continues. She can reconsider while the site remains accessible.")]]
  ]),
  gm("Stopping this working does not heal Eldergleam. The Throat component of the pain can subside; the root-network source continues. Let Saijah make her own Tower connection later."),
  jump("Return to the company", "greybeards")
]));
module2.scenes.push(scene("gear-reward", "19 \u2014 GEAR\u2019s earned understanding", "Only after both scans and the sample. The reward opens a route; it does not select the ending.", [
  alert("GATE: intact scan + released scan + retrieved fragment. Partial data does not grant the full procedure. If something missing remains obtainable, give the party that actual opportunity."),
  ra("GEAR turns the obsidian fragment between two metal fingers. His lenses shift to the broken surface, then back to you."),
  say("GEAR", "This is a method for changing the shape of a soul. I can execute the harmonic procedure. The instrument must be Mehrunes\u2019 Razor."),
  b("handout", { title: "The earned route \u2014 give these terms before any commitment", text: "GEAR can perform the harmonic soul-carving once you obtain Mehrunes\u2019 Razor. You still need a Lorkhan-touched site and a defining aspect of self named aloud and renounced. No extra Tonal Resonator is required for this route.\nThe carved shape can receive dragon souls and instantly learn Shouts. Permanent costs: \u22122 maximum HP, \u22122 maximum FP, \u22122 Persuasion TN, +2 Intimidation TN. Restoration healing deals1 irreducible damage instead of healing. The named sacrifice is truly lost.\nEvery Shout is Major,0FP, followed by Soul Dissonance on the full d20 table below. This is an available future procedure, not something performed or agreed to tonight." }),
  stop("Give the discovery to the players. Ask what they want to examine or compare. GEAR does not decide they should become False Dragonborn."),
  choice("What they ask / decide", [
    ["Can it make us Dragonborn?", [say("GEAR", "It can reproduce the shape required to receive a dragon\u2019s soul. The original soul must be cut to make that shape."), gm("Practical officiant competence, not prophecy or a discovery about his own core. Explain ALL costs before consent. He has not acquired the Razor or learned its current location. This route has no extra Tonal Resonator prerequisite.")]],
    ["What does it cost?", [gm("Give the whole handout in plain GM language before anyone chooses. Permanent costs are not hidden behind a further question."), b("handout", { title: "The carved soul \u2014 what choosing it means", text: "Required: Mehrunes\u2019 Razor; a Lorkhan-touched site (Lunar Forge, Underforge, or Atronach Stone on the appropriate night); a defining aspect of self named aloud and renounced. GEAR can perform the harmonic procedure after this earned study.\nBoon: absorb slain dragon souls and instantly learn Shouts from Word Walls/the Elder Scroll. This is a forged soul, not proof of Akatosh\u2019s selection.\nPermanent costs: \u22122 maximum HP; \u22122 maximum FP; \u22122 Persuasion TN; +2 Intimidation TN. Restoration healing deals1 irreducible damage INSTEAD of healing. The defining sacrifice is truly lost.\nA Shout is Major,0FP, immediately followed by the Soul Dissonance d20 backlash. The full table is below. This opens a future option; listening is not consent." })]],
    ["They want a different application / decline", [gm("Hear the proposal. GEAR can compare relevant data without solving every metaphysical problem. Record the experiment. Existing Resonator quests still provide their own capabilities. The earned route stays available if they decline it now. No compulsory sacrifice.")]]
  ]),
  card("Soul Dissonance \u2014 full d20, only if a future forged soul uses a Shout", ...(0, import_node_fs.readFileSync)((0, import_node_path.resolve)(root, "Toryggs legacy/Daedric path"), "utf8").split("Soul Dissonance Table (Roll 1d20 - No FP Cost)")[1].split("V. The Living Example:")[0].trim().split(/\r?\n(?=\d+\.)/).map((s) => s.replace(/\r?\n/g, " "))),
  gm("Gaelen\u2019s current character document specifies real care on a replaced non-mortal substrate. Do not portray him as emotionless from older ritual language. This reward grants no authority to carve an unwilling person."),
  jump("The sanctuary offer and road out", "greybeards")
], "resolution"));
module2.scenes.push(scene("greybeards", "20 \u2014 The mountain and the company", "Run only after successful disruption. The inner stair preserves the vault secret.", [
  ra("The masters come down the inner stair when the shaking stops. They hold the wall as they descend. Arngeir stands beside the wounded root, where the black lines have withered to scars in the stone."),
  say("ARNGEIR", "Staunched. A cut finger, bound. The body of the thing that attacked this mountain is still out there, and still working."),
  ra("He bows to the company."),
  say("ARNGEIR", "The Way of the Voice is open to you. It is a small thing to offer the people who held up the sky. It is what we have."),
  choice("Their response", [
    ["Accept / ask what that means", [gm("High Hrothgar offers sanctuary and scholarship. The masters can identify known Word Wall locations; they do not instantly grant Shouts, power, Dragonborn recognition, or special sight. No roll gates the offer."), say("ARNGEIR", "You may rest here. Bring us the words you find. We will study them with you.")]],
    ["Challenge their earlier refusal to help", [gm("Let the PC speak. Arngeir can hear anger without erasing the earlier doctrine or becoming a travelling warrior."), say("ARNGEIR", "I heard what you asked of us. I will hear it again.")]],
    ["Tell them about the vault", [gm("This is the party\u2019s disclosure. The masters used the INNER STAIR, not the secret vault. Its location remains secret unless players reveal it. Esbern\u2019s notes contain only what he actually recorded.")]],
    ["They decline and leave", [gm("The offer stands. Let them collect companions, remains, cart, evidence, and choose a destination. No insult penalty or compulsory lecture.")]]
  ]),
  card("What they actually leave with", "One AP each for completing FireB, once. Sanctuary and scholarship offered. Actual collected inert shards/samples. No automatic Grimoire, graft-ring,1400gold, Razor, or ancestral armor.", "GEAR knowledge only if earned; relic power only if dedicated; Hircine trade only if chosen; Jasper death only if it occurred. Preserve actual defectors, captives, and survivors.", "Mable\u2019s burial remains owed. Bjorn\u2019s old armor is at home in Windstad/Morthal, not this vault. Decide with the party how they keep the promise.", "The Throat is staunched; Eldergleam continues. Do not undo all temporal aging or declare the province healed. Varon\u2019s pain and mission remain. Valerius\u2019s Ring hears what Orion hears; record actual disclosures, not private events outside earshot."),
  jump("Close tonight on their next choice", "close")
], "resolution"));
module2.scenes.push(scene("close", "21 \u2014 The next road is theirs", "Record tonight\u2019s choices; restore the wider story without a compulsory new adventure.", [
  gm("Esbern rejoins from his actual watch when they reach him. Use this at the bronze doors/vault, not as a teleport into the fight. On failure, stage the actual exit instead."),
  ra("Esbern stands beside his notes at the bronze doors. He looks past you toward the undercroft, then counts the people coming back."),
  say("ESBERN", "What happened in there?"),
  stop("Let players report it in their words. Give Jasper\u2019s player and any fallen PCs room before pushing another hook."),
  say("ESBERN", "I still need the Dragonstone. Without that map, I\u2019m guessing at graves."),
  gm("This is a request, not an automatic Bleak Falls departure. Burial, rest, GEAR\u2019s Razor route, Varon\u2019s care, and Eldergleam can all be priorities. Let survivors choose what they promise one another."),
  card("GM consequences carried forward \u2014 not player omniscience", "FireA: Krusp and Danica handle Windhelm. Plague attrition scars her lungs; the later dragon maiming is a separate event. Deliver actual reports later, not as Esbern\u2019s instant news.", "FireC: Dragonstone remains unrecovered; Antoine rebuilds unobserved; Strain2.0 pressure continues. A month between real sessions does not itself advance fictional weeks.", "If Gaelen escaped, Eldergleam remains his work and the Lanterns interest him. If actually killed, record that instead; do not reuse a dead NPC. No automatic revenge attack.", "Outstanding: Dirge reckoning, the Ring\u2019s information, Mable\u2019s burial, companion choices. GEAR\u2019s study does not complete the Arkngthamz or Resonator quests."),
  stop("Ask each player for a final action or next-session intention. Record actual HP/FP/conditions; anchor states; Jasper/Gaelen fate; GEAR\u2019s three evidence fields; Varon\u2019s decision; Saijah\u2019s trade/dedication; survivors/dead; loot/AP; destination. Use the app\u2019s existing save/export. Planned follow-up is not played canon."),
  b("exit", { description: "End tonight after final actions and saving the actual result." })
], "resolution"));
module2.scenes.push(scene("provenance", "22 \u2014 GM sources and explicit completion choices", "Audit reference, not spoken content. Existing canon was not rewritten.", [
  card("Source checks \u2014 actual quotations", "Chapter31:68: GEAR: \u201CThis will not extinguish life\u2026 This will\u2026 do something else.\u201D Diagnosis is not a guarantee of preserved identity.", "Chapter31:234: Alfonso: \u201CYour arguments make sense\u2026 But change that happens without my name on it is not something I accept.\u201D Continue from that answer.", "Chapter31:344: Gaelen: \u201CAll this fighting is so futile\u2026 We can just work together. Please. I mean you no harm.\u201D He works without attacking.", "SCENE22\u201323 PREP decisions2\u20133: \u201C300 HP each, DR10\u201D; \u201CHard Might wrench: REMOVED\u201D; counter-note \u201CHard Magic(-4),100damage\u2026ignoresDR.\u201D", "GEAR:305\u2013320 scanner: \u201CMajor Action\u201D; \u201C6FP\u201D; \u201CLine of sight,60feet\u201D; \u201Cnext ally\u2026gains Advantage.\u201D Uses the existing scanner.", "FIRE_B_SESSION_RUNSHEET:1722: \u201CIsmara already gave GEAR purpose.\u201D His question concerns the disappearance. User-approved reward: GEAR performs the future False Dragonborn procedure with Razor; existing site, sacrifice, and costs stay; no extra Resonator.", "Daedric path III\u2013IV: Razor; Lorkhan-touched site; defining renunciation; \u22122maxHP/FP; Persuasion\u22122/Intimidation+2; Restoration causes1damage; Major0FP Shout plus d20 Dissonance.", "September28 cm-hircine / end-disrupt and PLANNING SCRATCH locked\xA74: later0HP offer, root altar, movement-itself attack or Feather Advantage. These supersede the incompatible older June pacing for this build.", "Sources read: full chapter31, Gaelen character document, director, Jasper brief, Scene22\u201323, pickup audit; GEAR\u2019s complete scanner/current-state sections. Historical contradictions remain in original files, not silently carried into tonight."),
  card("New runnable completions \u2014 explicitly preparation", "GEAR: intact and released scan plus sample,12FP total. This implements the approved reward; it is not a recovered past action.", "Four MasterTL1 station keepers; tool attack and limited physical interception. Their previously unfilled actions are labelled as new preparation. No added caster army.", "Local rulings: counter-tone60ft LOS; Fire Storm outer damage15; stolen spell uses normal action slot; extra weather turn is non-recursive; warned unopposed work advances one beat/round. Completed turns are unchanged.", "Previously unfilled powers: Talon Stoop base6/Agility, once per own bonus movement; Hircine revival1HP, claws base4, Minor Mark60ft. These are new prep, not already-played powers.", "All96 approved recap paragraphs remain verbatim. This content build rewrites no canon chapter, tracker, web edge, or app networking."),
  card("Named dialogue audit \u2014 WRITING GUIDE IX0\u20138", "0PASS: visible actions in staging, motives in GM notes. 1PASS: consistent GEAR request; no composed stinger over a friend\u2019s death. 2PASS: measurements and practical requests, not lectures on PC expertise.", "3PASS: no comments on narrative design. 4PASS: no interrupted in-world performance. 5PASS: new lines are plain requests/responses; existing SOURCE anchors remain optional and labelled.", "6PASS: historical claims use chapter31 and the approved recap; future procedure is preparation. 7PASS: GEAR seeks access/data; Nora seeks care and shards; Varon seeks promised help; Bjorn checks Mila\u2019s hands; Ylva offers help; Arngeir offers sanctuary; Esbern seeks a report/map.", "8PASS: lines do not explain the rhetorical reason they are spoken. G1 quotations above; G8 whole paused scene/director read before building. No PC responses or conclusions scripted."),
  jump("Start tonight", "recap-1"),
  jump("Skip recap if already read", "pickup")
]));
var auditScene = module2.scenes.pop();
import_strict.default.equal(auditScene.id, "bleeding-return:provenance");
module2.scenes.find((s) => s.id === "bleeding-return:pickup").blocks.push(...auditScene.blocks.filter((x) => x.kind === "card"));
var endings = module2.scenes.find((s) => s.id === "bleeding-return:endings").blocks[0];
endings.variant = "endings";
endings.role = "endings";
endings.options.forEach((o) => {
  o.planned = true;
  o.source = "Existing Fire B outcomes, adapted to the recorded pickup";
  o.blocks = o.blocks.map((x) => x.kind === "gmNote" ? { id: x.id, kind: "list", items: [x.text] } : x);
});
var fightScene = module2.scenes.find((s) => s.id === "bleeding-return:combat");
var fight = fightScene.blocks.find((x) => x.kind === "combat");
node("accuse").room = "Esbern remains outside on watch. Only stage his reaction if a player has actually brought him in.";
node("attack").info = ["Combat is already active. Preserve the current initiative. Gaelen does not retaliate; resolve the attack against his actual defenses. Jasper and the station keepers choose their own responses on their available actions."];
node("attack").room = "Gaelen answers the attacker. Use the actual positions and available reactions of defenders; no free new interception.";
node("esbern").next = ["hub"];
node("agree").info = ["Ask each player what they physically do. Support, a truce, withdrawal and continued opposition are distinct actions.", "Esbern remains outside. Bjorn protects Mila; GEAR can study without joining; Varon receives an on-camera chance to choose. Jasper\u2019s guest player controls his response."];
node("rightworld").info.push("Alfonso has already made this distinction. A new proposal changes the negotiation; it is not a failed persuasion check to rerun. Do not demand a complete cosmology before respecting a refusal.");
node("moral").info.push("The volunteers\u2019 consent does not establish everybody else\u2019s consent. Gaelen may defend his analogy, but he cannot erase that difference or guarantee memory/personhood. A good objection need not convert him to remain valid.");
node("orion").anchors.unshift({ text: "How many masters can one person serve before the word choice stops meaning anything?", source: "SOURCE", ref: "FIRE_B_SESSION_RUNSHEET.html:1740" });
node("orion").info.push("Offer this on the first natural opening after Orion acts, even if he asks no lore question. Address Orion; leave the private Molag Bal conversation private. If he refuses or keeps fighting, accept that answer. No compulsory second refusal scene.");
node("varon").info.push("DELIVER, do not leave as background: when Gaelen offers relief, describe Varon\u2019s hand at his scar to Saijah/Alfonso. Let those PCs act. Give a second visible opportunity if he later approaches the work; announce that movement before deciding a defection. Use actual initiative and positions. If interrupted by an earned fast victory, his treatment request remains for the aftermath.");
fight.combat.statusFields.push(
  { id: "return-field:orion-pitch", label: "Orion freedom pitch / response", initial: "Not yet offered" },
  { id: "return-field:varon-choice", label: "Varon: visible offer / intervention / choice", initial: "Unresolved \u2014 no automatic defection" },
  { id: "return-field:identity-question", label: "Memory / separate selves objection", initial: "Not yet raised" },
  { id: "return-field:escape-delivered", label: "Gaelen escape delivered", initial: "No \u2014 deliver once if alive at disruption" }
);
fightScene.blocks.splice(
  fightScene.blocks.indexOf(fight),
  0,
  card(
    "Tonight\u2019s dramatic throughline \u2014 opportunities, not a compulsory script",
    "FIRST LIVE OPENING: GEAR\u2019s practical request in11. Then a player acts. Gaelen answers the current person; Jasper continues taking his actual turns. The recap is not replayed as an entrance.",
    "FIRST ORION OPENING: offer the claims/freedom question from his director node. This pitch was not delivered last session. Give Orion the floor; Nora cannot answer for him. Mark his response, including a refusal to engage.",
    "WHEN RELIEF IS OFFERED: Varon\u2019s scar-touch must be visible to Saijah or Alfonso. If he approaches the work, show the movement and let them intervene before resolving it. Never declare an off-screen defection. His promised treatment remains an alternative, not a cure already received.",
    "WHEN MEMORY/CONSENT COMES UP: Gaelen must own the uncertainty about remembered people and separate selves. Hear the PC\u2019s answer. Mila may ask her nearby PC \u201CDo we remember?\u201D; do not stage an NPC debate that answers it for them.",
    "MID-FIGHT: Quiet Wish once, overheard by a physically nearby PC while attention is on Jasper. The line is said over the work, not performed to the party.",
    "AT THREE ANCHORS: honor the earned disruption immediately. Never add HP, delay it for missed dialogue, or make the party kill Jasper first. Resolve his guest player\u2019s continued actions; then give the room time for care and choices."
  )
);
fight.combat.triggers.push(
  { id: "return-varon-visible", condition: "Relief is offered, or Varon considers approaching the working \u2014 Saijah/Alfonso can see him", blocks: [
    ra("Varon presses his thumb behind his ear. His fingers shake against the scar."),
    gm("Describe this to Saijah or Alfonso at their actual position, then stop for their action. His private request to Alfonso is not public knowledge. If he starts toward an anchor, describe that move before completing it; use his real turn. Hear Saijah\u2019s appeal or Alfonso\u2019s concrete alternative. Nobody owns his choice."),
    gm("If ignored: he can question Gaelen or seek access on his turn; an approach is not yet a vow, magical cure, or irreversible betrayal. If he chooses the Dawn after an actual exchange, record whether he leaves, stands aside, or aids a station. If he stays, record what he accepted. No invented loyalty TN or automatic romance check.")
  ] },
  { id: "return-identity", condition: "A PC raises memory/personhood, or Mila hears the offer while beside a PC", blocks: [
    gm("If a player already raised the objection, use their words and let Gaelen answer; skip Mila\u2019s prompt. Otherwise direct her question to the PC beside her, not to another NPC."),
    say("MILA", "Do we remember?"),
    stop("Give the player the answer. Gaelen cannot guarantee memories or separate selves survive. If asked, he admits that limit. He may still proceed. The objection is valid without discovering a lie or winning an instant conversion.")
  ] }
);
var aftermathScene = module2.scenes.find((s) => s.id === "bleeding-return:aftermath");
aftermathScene.blocks.splice(1, 0, gm("Close actual decisions before moving on: GEAR\u2019s evidence and allegiance; Varon\u2019s answer and pending treatment; Jasper\u2019s fate; who needs immediate care. If a fast victory skipped a pitch, preserve that victory. Unresolved questions can continue afterward; do not replay a dead or absent Gaelen."));
var completionScene = module2.scenes.find((s) => s.id === "bleeding-return:completion");
var completionRead = completionScene.blocks.find((x) => x.kind === "readAloud");
var departure = completionRead.paragraphs.pop();
completionScene.blocks.splice(
  completionScene.blocks.indexOf(completionRead) + 1,
  0,
  gm("The following departure applies ONLY if Gaelen is alive and still physically present. If he died or phased earlier, omit it. Ritual completion never resurrects him or duplicates his escape."),
  ra(departure)
);
var closeScene = module2.scenes.find((s) => s.id === "bleeding-return:close");
closeScene.blocks.splice(
  closeScene.blocks.length - 2,
  0,
  card(
    "The larger story \u2014 carry the established seeds, do not cash them early",
    "TONIGHT CLOSES FIRE B: the Throat\u2019s working is disrupted or its completion has consequences. This is not the end of the Dagon threat or the campaign. Saving the mountain is a real local victory even if Gaelen escapes.",
    "SAIJAH / ELDERGLEAM: preserve the evidence she encountered: gildergreen corruption, the Throat, the repeated word TOWER and pain from separate sources. The planned connection belongs to her player on the road out, days later. If she makes it now, hear her; never require a predetermined realization or deliver it through an NPC.",
    "DANICA / THE HEART: the real Eldergleam\u2019s location belongs to the chosen sisters. Reconciliation with Danica is the established Kynareth cure route; one sister is in Whiterun, another visiting Solitude. These are GM knowledge until learned. No named map pin or automatic disclosure from Esbern.",
    "OPEN INTERVENTIONS: gildergreen nodes remain saveable. The Solitude node is the planned strong first opportunity; prepare the actual road encounter when the party chooses its road. Hircine\u2019s Alpha/cull alternative remains later, including Ylva\u2019s long-fuse part. Tonight\u2019s Talon choice does not play that reckoning early.",
    "THE CAMPAIGN FORK: GEAR\u2019s earned officiant competence opens the existing False Dragonborn route; Razor, site, sacrifice and costs remain. Bjorn\u2019s unexplained changes continue to support the other path without confirming him here. Neither route is selected tonight by prep.",
    "STRATEGIC THREAD: Esbern still needs the Dragonstone. Bleak Falls leads back toward Alduin\u2019s Wall / Sky Haven and the campaign\u2019s dragon investigation. Burial, rest, companion care and other obligations are real competing priorities; his request does not pick the next adventure.",
    "REWARD PRIORITY: the broad gate outline mentions a Word of Power. The detailed module Scene23 and current runsheet specify sanctuary, scholarship and Word Wall locations instead of an instant Shout. Use that specific reward here; do not invent a new Word or a Dragonborn recognition ceremony."
  )
);
fight.combat.trackers[0].triggerBlocks.unshift(gm("Check Gaelen\u2019s actual fate first. Read the escape below ONLY if he is alive and present, and it has not been delivered. If already dead or gone, skip that read-aloud: the third anchor still breaks, the working still disrupts, and its weather ends."));
endings.options[0].blocks.unshift(gm("Check Gaelen\u2019s actual fate and the escape-delivered field before the following read-aloud. Skip his escape if dead, absent, or already delivered; preserve the earned disruption."));
module2.scenes.find((s) => s.id === "bleeding-return:pickup").blocks.unshift(alert("REVIEWED CONTENT: this is a separate library edition so opening it cannot overwrite hand-edits to the earlier copy. Existing anchor/evidence block ids are preserved. Check the displayed values before resuming; a fresh browser still needs the table\u2019s actual save."));
fight.combat.cards[0].items = [jasperItems[0], jasperItems[1], jasperItems.at(-1), "Full spell costs, defenses, needles, personal Tempo, and absorption rules: expand the Jasper card directly below these controls."];
fight.combat.cards[1].items = [assistantItems[0], assistantItems[1], "Tool attack: Major, reach5ft, Might18,33 physical before DR. Limited interpose and graft rules are expanded in the keeper card directly below."];
fightScene.blocks.splice(fightScene.blocks.indexOf(fight) + 1, 0, card("Jasper \u2014 complete spell, Tempo, and defense reference", ...jasperItems), card("Dawn keepers \u2014 complete attacks and interception", ...assistantItems));
module2.scenes.forEach((s) => {
  s.moduleId = module2.id;
});
var expected = [...approved.matchAll(/^>> READ ALOUD\r?\n([^\r\n]+)/gm)].map((m) => m[1]);
var actual = module2.scenes.slice(0, 9).flatMap((s) => s.blocks.flatMap((x) => x.kind === "readAloud" ? x.paragraphs : []));
import_strict.default.deepEqual(actual, expected, "Approved recap must stay verbatim");
import_strict.default.equal(module2.scenes.length, 21);
var walk = (blocks) => blocks.flatMap((x) => [x, ...walk(x.blocks || []), ...(x.options || []).flatMap((o) => walk(o.blocks)), ...x.kind === "combat" ? [...x.combat.trackers.flatMap((t) => walk(t.triggerBlocks)), ...x.combat.triggers.flatMap((t) => walk(t.blocks))] : []]);
var all = module2.scenes.flatMap((s) => walk(s.blocks));
var sceneIds = new Set(module2.scenes.map((s) => s.id));
for (const x of all) if (x.kind === "exit" && x.targetSceneId) (0, import_strict.default)(sceneIds.has(x.targetSceneId), `Broken jump ${x.targetSceneId}`);
for (const s of module2.scenes) for (const x of s.exits) (0, import_strict.default)(sceneIds.has(x.targetSceneId));
import_strict.default.equal(new Set(all.map((x) => x.id)).size, all.length, "Unique block ids");
(0, import_strict.default)(module2.scenes.every((s) => s.enemies.length === 0), "Never deploy a fresh fight over the saved pickup");
var warnings = lintModuleV2(module2);
import_strict.default.deepEqual(warnings, [], "Native app linter must have no unresolved warnings");
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, "The Bleeding Stair - Tonight.module.json"), JSON.stringify(module2, null, 2) + "\n");
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, "The Bleeding Stair - Tonight.data.ts"), '/* Generated session CONTENT. Rebuild from build_return_session.ts. */\nimport type { CampaignModule } from "@/types/campaign";\nexport const BLEEDING_STAIR_RETURN: CampaignModule = ' + JSON.stringify(module2, null, 2) + ";\n");
(0, import_node_fs.writeFileSync)((0, import_node_path.resolve)(dir, "The Bleeding Stair - Tonight.validation.json"), JSON.stringify({ sceneCount: module2.scenes.length, recapParagraphs: expected.length, blockCount: all.length, directorNodes: nodes.length, warnings, checks: ["verbatim recap", "all navigation targets", "unique persistent ids", "no fresh combat deployment", "all native block kinds"], built: (/* @__PURE__ */ new Date()).toISOString() }, null, 2));
console.log(JSON.stringify({ scenes: module2.scenes.length, blocks: all.length, directorNodes: nodes.length, recapParagraphs: expected.length, warnings }, null, 2));
