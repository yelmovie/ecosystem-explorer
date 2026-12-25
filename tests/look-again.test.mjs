import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, garden, linkFood } from '../src/engine.js';
import { activityGuidance, activityHint } from '../src/learning.js';
import { reads, again, lookAgain, looked, forget, shutChoices, nextUnplaced } from '../src/progress.js';
import { roleCards, specimens } from '../src/data.js';
import { session as river, resetSession, nextMove } from '../src/restore-day.js';
import { session as glass, asking, gardenMove } from '../src/glass-garden.js';

// 2026-12-26: after a wrong try the choices stay shut until the clue has been looked at again. Nothing here depends on time.
const drafts = () => initialState().drafts;

test('nothing is shut before a wrong try, and only the looking opens it again', () => {
  reads.clear();
  for (const id of ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08']) assert.equal(shutChoices(id), '', id);
  lookAgain('p05', 'frog', 'snake'); reads.add('p06:frog');
  assert.deepEqual(again('p05'), ['frog', 'snake']); assert.equal(shutChoices('p05'), '.web-node'); assert.equal(shutChoices('p07'), '');
  assert.equal(looked('p05', 'plants'), false); assert.equal(looked('p05', 'frog'), true); assert.deepEqual(again('p05'), ['snake']);
  forget('p05'); assert.equal(shutChoices('p05'), ''); assert.ok(reads.has('p06:frog'), 'other notes stay');
  reads.clear();
});

test('a card that came back is not picked up for the student, and the guide shows where to look', () => {
  reads.clear(); const d = drafts();
  try {
    assert.equal(nextUnplaced(roleCards, d.p03.roles, 'p03'), roleCards[0].id);
    for (const c of roleCards) d.p03.roles[c.id] = c.role;
    delete d.p03.roles[roleCards[0].id]; lookAgain('p03', roleCards[0].id);
    assert.equal(nextUnplaced(roleCards, d.p03.roles, 'p03'), '');
    assert.match(activityGuidance('p03', d.p03).selector, new RegExp(`role-pick.*${roleCards[0].id}`));
    looked('p03', roleCards[0].id); assert.equal(nextUnplaced(roleCards, d.p03.roles, 'p03'), roleCards[0].id);
    for (const s of specimens) d.p02.groups[s.id] = s.type;
    delete d.p02.groups[specimens[1].id]; lookAgain('p02', specimens[1].id);
    assert.match(activityGuidance('p02', d.p02).selector, /p02-wheel/); assert.match(shutChoices('p02'), new RegExp(specimens[1].id));
    lookAgain('p05', 'frog'); assert.match(activityGuidance('p05', d.p05).selector, /food-guide/);
    lookAgain('p07', 'clue'); assert.match(activityGuidance('p07', d.p07).selector, /cause-look/);
  } finally { reads.clear(); }
});

test('the river and the glass wait for the look, and auto-play never answers in their place', () => {
  resetSession(); const d = drafts().p09; nextMove(d);
  river.place = 'source'; river.look = 'pipe'; assert.equal(nextMove(d).selector, '.rd-pipe');
  d.selected = ['source', 'clean', 'trees']; river.look = 'frog'; assert.match(nextMove(d).selector, /data-org="frog".*rd-think/); assert.ok(!nextMove(d).play);
  resetSession();
  const g = drafts().p10; g.phase = 'design'; g.elements = [...garden.world, ...garden.chain, ...garden.friends]; linkFood(g);
  assert.ok(asking(g)); assert.ok(gardenMove(g).pause && !gardenMove(g).play);
  Object.assign(glass, { draft: g, look: 'arrows', answered: false }); assert.match(gardenMove(g).selector, /frog.*sparrow/); assert.ok(!gardenMove(g).play);
  Object.assign(glass, { look: '', answered: true }); assert.equal(gardenMove(g).play, 'shake');
  g.shock = true; assert.equal(asking(g), false); Object.assign(glass, { look: 'frog' }); assert.match(gardenMove(g).selector, /frog/);
  Object.assign(glass, { draft: null, guessed: false, answered: false, look: '' });
});

test('while the seawater question is shut, the last hint is still about the seawater', () => {
  reads.clear(); const d = drafts().p02;
  try {
    for (const c of specimens) d.groups[c.id] = c.type;
    lookAgain('p02', 'seawater');
    assert.match(activityGuidance('p02', d).selector, /p02-wheel/);
    assert.match(activityHint('p02', d, {}, 2), /물 카드.*바닷물 자체/);
  } finally { reads.clear(); }
});
