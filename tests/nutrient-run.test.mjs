import test from 'node:test';
import assert from 'node:assert/strict';
import { stepInto, courses, runLines } from '../src/nutrient-run.js';
import { voiceLines } from '../src/voice-lines.js';

// Run a whole course with a lane per middle column; returns the organism reached or the reason of the fall.
const run = (course, lanes, removed) => {
  let from = 'plants';
  for (let c = 1; c < 4; c++) { const s = stepInto(course, c, lanes[c - 1] || 'top', from, removed); if (!s.ok) return s.why; from = s.to; }
  return from;
};
test('2026-12-22: the nutrient run follows the food-web arrows and a removed organism leaves a gap', () => {
  assert.equal(run('A', ['top', 'top'], ''), 'snake', 'a whole chain reaches the snake');
  for (const lanes of [['top', 'top'], ['bottom', 'top'], ['top', 'bottom'], ['bottom', 'bottom']]) assert.notEqual(run('A', lanes, 'grasshopper'), 'snake', 'the chain without 메뚜기 never reaches the snake');
  assert.equal(run('B', ['top', 'top'], 'grasshopper'), 'removed');
  assert.equal(run('B', ['bottom', 'top'], 'grasshopper'), 'snake', 'the web keeps another path');
  assert.equal(run('B', ['bottom', 'bottom'], 'grasshopper'), 'snake');
  assert.equal(run('B', ['top', 'top'], 'frog'), 'removed');
  assert.equal(run('B', ['top', 'bottom'], 'frog'), 'snake');
  for (const c of Object.values(courses)) assert.equal(c.cols.length, 4);
});
test('every nutrient run line has its voice with the same words', () => {
  for (const [key, text] of Object.entries(runLines)) assert.equal(voiceLines.find(l => l.id === `run-p06-${key}`)?.text, text);
});

test('2026-12-22: the sort run and the cause run follow the board rules', async () => {
  const { sortInto, sortRun, causeRun, causeLane, sortLines, causeLines } = await import('../src/nutrient-run.js');
  const { specimens, causes } = await import('../src/data.js');
  for (const s of specimens) { assert.equal(sortInto(s.type, s.type === 'living' ? 'top' : 'bottom'), true); assert.equal(sortInto(s.type, s.type === 'living' ? 'bottom' : 'top'), false); }
  const all = sortRun({}, '');
  assert.equal(all.courses.length, specimens.length + 1, 'every card, then 바닷물');
  assert.equal(all.courses.at(-1).judge(1, 'top').why, 'sea');
  assert.equal(sortRun(Object.fromEntries(specimens.map(s => [s.id, s.type])), 'nonliving').courses.length, 0);
  causes.forEach((c, row) => {
    const run = causeRun(row).courses[0];
    for (let col = 1; col <= 3; col++) {
      const right = causeLane(row, col - 1), wrong = right === 'top' ? 'bottom' : 'top';
      assert.equal(run.judge(col, right).ok, true); assert.equal(run.judge(col, wrong).ok, false);
      assert.equal(run.cols[col][right].name, c[['action', 'change', 'impact'][col - 1]][0]);
    }
  });
  assert.notDeepEqual([0, 1, 2].map(k => causeLane(0, k)), [0, 1, 2].map(() => 'top'), 'the right card is not always on one lane');
  for (const [p, lines] of [['p02', sortLines], ['p07', causeLines]]) for (const [key, text] of Object.entries(lines)) assert.equal(voiceLines.find(l => l.id === `run-${p}-${key}`)?.text, text);
});
