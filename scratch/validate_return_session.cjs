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

// scratch/validate_return_session.ts
var import_node_fs = require("node:fs");
var import_strict = __toESM(require("node:assert/strict"));

// ../skyrim-codex/src/types/campaign.ts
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

// ../skyrim-codex/src/utils/sceneBlocks.ts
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
  const scene = createScene({
    ...raw,
    blocks,
    enemies: raw.enemies ?? [],
    exits: raw.exits ?? [],
    tags: raw.tags ?? [],
    schemaVersion: CAMPAIGN_SCHEMA_VERSION
  });
  delete scene.readAloud;
  delete scene.gmNotes;
  delete scene.bullets;
  delete scene.npcs;
  delete scene.checks;
  delete scene.findables;
  return scene;
}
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
  const scenes2 = module2.scenes;
  if (scenes2.length === 0) w.push("No scenes yet.");
  const ids = new Set(scenes2.map((s) => s.id));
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
  scenes2.forEach((s, i) => {
    const n = `Scene ${i + 1} "${s.title}"`;
    const all = [];
    walkBlocks(s.blocks, (b) => all.push(b));
    const kind = s.kind ?? "scene";
    if (s.blocks.length === 0) w.push(`${n}: empty.`);
    if ((kind === "scene" || kind === "opening" || kind === "resolution" || kind === "conversation") && !all.some((b) => b.kind === "readAloud" && b.paragraphs.some((p) => !blank(p)))) {
      w.push(`${n}: no read-aloud (every scene opens with one).`);
    }
    if (s.exits.length === 0 && i < scenes2.length - 1 && kind !== "endings" && !all.some((b) => b.kind === "exit")) {
      w.push(`${n}: no EXIT. The GM won't know where it leads.`);
    }
    s.exits.forEach((e) => {
      if (e.targetSceneId && !ids.has(e.targetSceneId)) w.push(`${n}: an exit points at a deleted scene.`);
    });
    all.forEach((b) => {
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

// ../skyrim-codex/src/utils/moduleCompiler.ts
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
  const scenes2 = [];
  let current = null;
  const start = (title) => {
    current = { title: title.trim() || "Untitled Scene", body: [] };
    scenes2.push(current);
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
  return scenes2.filter((s) => s.title || s.body.some((l) => l.trim()));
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
  const scene = newRawScene(raw.title);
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
      scene.npcs.push(npc);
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
    scene.checks.push(...extractChecks(line));
    if (/^>>?\s*read\s*aloud/i.test(line)) {
      mode = "readaloud";
      continue;
    }
    const ho = line.match(/^>>?\s*handout\s*[-–—:]+\s*(.+)$/i);
    if (ho) {
      handout = { id: uid(), name: ho[1].trim(), description: "", readAloud: "", resolved: false };
      scene.findables.push(handout);
      mode = "handout";
      continue;
    }
    if (/^gm:/i.test(line)) {
      scene.gmNotes.push(line.replace(/^gm:\s*/i, ""));
      mode = "none";
      continue;
    }
    const find = line.match(/^find\b[ \-–—:]*(.*)$/i);
    if (find) {
      findSection = { id: uid(), name: (find[1] || "Findable").trim(), description: "", resolved: false };
      scene.findables.push(findSection);
      mode = "none";
      continue;
    }
    const exit = line.match(/^exit\s*[-–—]*>?\s*(.+)$/i);
    if (exit) {
      const parts = exit[1].split(/\s*->\s*|\s{2,}->\s*/);
      const link = { id: uid(), description: parts[0].trim() };
      if (parts[1]) link.branchLabel = parts[1].trim();
      scene.exits.push(link);
      mode = "none";
      continue;
    }
    const enemies = line.match(/^enemies:\s*(.+)$/i);
    if (enemies) {
      scene.enemies.push(...enemies[1].split(",").map((s) => s.trim()).filter(Boolean));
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
      scene.subtitle = subtitle[1].trim();
      subtitleSet = true;
      continue;
    }
    if (mode === "readaloud") {
      scene.readAloud.push(stripQuote(line));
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
        scene.bullets.push(bullet[1].trim());
      }
      continue;
    }
    const italic = line.match(/^\*([^*]+)\*$/);
    if (italic && !subtitleSet && scene.readAloud.length === 0 && scene.bullets.length === 0) {
      scene.subtitle = italic[1].trim();
      subtitleSet = true;
      continue;
    }
    if (isAllCapsLabel(line)) continue;
    scene.bullets.push(line);
  }
  if (/combat|initiative|fight|battle/i.test(scene.title)) scene.type = "combat";
  else if (scene.npcs.length > 0 && /camp|farewell|debrief|meeting/i.test(scene.title)) scene.type = "character";
  return scene;
}
function normalizeTitle(s) {
  return s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}
function resolveExitTargets(scenes2) {
  const norm = scenes2.map((s) => normalizeTitle(s.title));
  scenes2.forEach((s) => {
    s.exits.forEach((ex) => {
      if (ex.targetSceneId || !ex.branchLabel) return;
      const label = normalizeTitle(ex.branchLabel);
      if (!label) return;
      let idx = norm.findIndex((t) => t === label);
      if (idx === -1) idx = norm.findIndex((t) => t.includes(label) || label.includes(t));
      if (idx !== -1) ex.targetSceneId = scenes2[idx].id;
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
  const scenes2 = withIds.map(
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
  const module2 = {
    id: moduleId,
    name,
    scenes: scenes2,
    sourcePath,
    tierTables: [],
    schemaVersion: CAMPAIGN_SCHEMA_VERSION
  };
  return { module: module2, inlineEdges, warnings: lintModuleV2(module2) };
}

// scratch/validate_return_session.ts
var path = "C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3/The Bleeding Stair - Return Session.md";
var source = (0, import_node_fs.readFileSync)(path, "utf8");
var result = compileModule(source, "The Bleeding Stair \u2014 Return Session", path);
var scenes = result.module.scenes;
import_strict.default.equal(scenes.length, 9, "all nine approved recap sections must import");
var expectedParagraphs = [...source.matchAll(/^>> READ ALOUD\r?\n([^\r\n]+)/gm)].map((m) => m[1]);
var actualParagraphs = scenes.flatMap((s) => s.blocks.flatMap((b) => b.kind === "readAloud" ? b.paragraphs : []));
import_strict.default.deepEqual(actualParagraphs, expectedParagraphs, "no spoken paragraph may become GM notes or bullets, or be dropped/reordered");
import_strict.default.deepEqual(result.warnings, [], "native compiler preflight");
(0, import_strict.default)(scenes.every((s) => s.enemies.length === 0), "recap must not deploy or reset combat");
(0, import_strict.default)(scenes.every((s) => s.blocks.every((b) => b.kind === "readAloud" || b.kind === "gmNote")), "only approved read-aloud and separated GM notes");
for (let i = 0; i < scenes.length - 1; i++) {
  import_strict.default.equal(scenes[i].exits.length, 1);
  import_strict.default.equal(scenes[i].exits[0].targetSceneId, scenes[i + 1].id, "exit must navigate to the next recap section");
}
import_strict.default.equal(scenes.at(-1)?.exits.length, 0, "stop at the existing pause; do not fabricate a continuation");
(0, import_strict.default)(!actualParagraphs.some((p) => /exact remaining HP|current approved GEAR angle|narrative’s initial account|patron intervention/i.test(p)), "GM-only material must not leak into read-aloud");
console.log(JSON.stringify({ sections: scenes.length, spokenParagraphs: actualParagraphs.length, spokenWords: actualParagraphs.join(" ").split(/\s+/).length, warnings: result.warnings, checks: "PASS: paragraph fidelity, order, separation, navigation, no combat deployment" }, null, 2));
