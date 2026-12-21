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
