import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { compileModule } from 'C:/Users/fbrown/Projects/skyrim-codex/src/utils/moduleCompiler';

const path = 'C:/Users/fbrown/Projects/Frogs-5-skyrim/Toryggs legacy/Adventure modules/choice gate 3/The Bleeding Stair - Return Session.md';
const source = readFileSync(path, 'utf8');
const result = compileModule(source, 'The Bleeding Stair — Return Session', path);
const scenes = result.module.scenes;
assert.equal(scenes.length, 9, 'all nine approved recap sections must import');
const expectedParagraphs = [...source.matchAll(/^>> READ ALOUD\r?\n([^\r\n]+)/gm)].map(m => m[1]);
const actualParagraphs = scenes.flatMap(s => s.blocks.flatMap(b => b.kind === 'readAloud' ? b.paragraphs : []));
assert.deepEqual(actualParagraphs, expectedParagraphs, 'no spoken paragraph may become GM notes or bullets, or be dropped/reordered');
assert.deepEqual(result.warnings, [], 'native compiler preflight');
assert(scenes.every(s => s.enemies.length === 0), 'recap must not deploy or reset combat');
assert(scenes.every(s => s.blocks.every(b => b.kind === 'readAloud' || b.kind === 'gmNote')), 'only approved read-aloud and separated GM notes');
for (let i = 0; i < scenes.length - 1; i++) {
  assert.equal(scenes[i].exits.length, 1);
  assert.equal(scenes[i].exits[0].targetSceneId, scenes[i + 1].id, 'exit must navigate to the next recap section');
}
assert.equal(scenes.at(-1)?.exits.length, 0, 'stop at the existing pause; do not fabricate a continuation');
assert(!actualParagraphs.some(p => /exact remaining HP|current approved GEAR angle|narrative’s initial account|patron intervention/i.test(p)), 'GM-only material must not leak into read-aloud');
console.log(JSON.stringify({ sections: scenes.length, spokenParagraphs: actualParagraphs.length, spokenWords: actualParagraphs.join(' ').split(/\s+/).length, warnings: result.warnings, checks: 'PASS: paragraph fidelity, order, separation, navigation, no combat deployment' }, null, 2));
