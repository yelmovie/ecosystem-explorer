import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialState, restoreState } from '../src/engine.js';
import { noteTry, noteHint, noteDone, startReplay, finishReplay, replaying, canReplay, activityLevel, standardLevels, achievementHtml, restoreAchievement, levelNames } from '../src/achievement.js';

const finish = (state, id) => { noteDone(state, id); state.completed.push(id); };
const all = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10'];

test('tries and the highest help step are counted until the activity is done, then kept', () => {
  const s = initialState();
  assert.equal(activityLevel(s, 'p01'), 'open');
  noteTry(s, 'p01', 1); noteTry(s, 'p01', 2); noteHint(s, 'p01', 1);
  assert.deepEqual(s.achievement.p01, { tries: 2, hints: 2, done: false });
  finish(s, 'p01');
  assert.equal(activityLevel(s, 'p01'), 'solo', 'help up to step 2 still counts as on my own');
  noteTry(s, 'p01', 3); noteHint(s, 'p01', 3);
  assert.deepEqual(s.achievement.p01, { tries: 2, hints: 2, done: true }, 'poking at a finished activity changes nothing');
  noteTry(s, 'p02', 3); finish(s, 'p02');
  assert.equal(activityLevel(s, 'p02'), 'helped');
  noteTry(s, 'nope', 1); assert.equal(s.achievement.nope, undefined);
});

test('standard levels: open until every mapped activity is done, helped if any used step 3, done for old saves', () => {
  const s = initialState();
  for (const id of all) finish(s, id);
  assert.deepEqual(standardLevels(s).map(r => r.level), ['solo', 'solo', 'solo']);
  assert.deepEqual(standardLevels(s).map(r => r.activities.map(a => a.id).join()), ['p01,p02,p03,p04,p10', 'p03,p04,p05,p06,p10', 'p07,p08,p09,p10']);
  s.achievement.p05.hints = 3;
  assert.deepEqual(standardLevels(s).map(r => r.level), ['solo', 'helped', 'solo']);
  s.completed = s.completed.filter(id => id !== 'p08');
  assert.equal(standardLevels(s)[2].level, 'open');
});

test('an older save without the record opens unchanged and shows plain 「해냈어요」, never a made-up level', () => {
  const raw = JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json', import.meta.url), 'utf8'));
  assert.equal(raw.achievement, undefined);
  const s = restoreState(raw);
  assert.equal(s.completed.length, 10); assert.deepEqual(s.achievement, {});
  assert.deepEqual(standardLevels(s).map(r => r.level), ['done', 'done', 'done']);
  const html = achievementHtml(s);
  assert.ok(html.includes(levelNames.done) && !html.includes('다시 살펴본 횟수'));
  assert.equal(restoreState(JSON.parse(JSON.stringify(s))).completed.length, 10, 'saving and loading again keeps progress');
});

test('saved records are cleaned: unknown activities, wrong types and huge numbers are dropped or clamped', () => {
  const got = restoreAchievement({ p01: { tries: 1e9, hints: 9, done: 'yes', run: { tries: -4, hints: 2.9 }, again: 3 }, p02: 'x', zz: { tries: 1 }, __proto__: { tries: 1 }, p03: [1] });
  assert.deepEqual(got, { p01: { tries: 999, hints: 3, done: false, again: 3 } });
  assert.deepEqual(restoreAchievement('no'), {}); assert.deepEqual(restoreAchievement([1]), {});
  assert.deepEqual(restoreState({ version: 1, achievement: { p01: { tries: 2, hints: 1, done: true } }, completed: ['p01'] }).achievement.p01, { tries: 2, hints: 1, done: true });
});

test('trying again keeps the better run and never touches rewards or completion', () => {
  const s = initialState();
  noteTry(s, 'p03', 3); finish(s, 'p03'); s.mapHits = { 0: 3 };
  assert.equal(activityLevel(s, 'p03'), 'helped');
  assert.equal(startReplay(s, 'p04'), false, 'only a finished activity can be tried again');
  assert.equal(canReplay(s, 'p03'), true); assert.equal(canReplay(s, 'p04'), false);
  assert.equal(startReplay(s, 'p03'), true); assert.equal(replaying(s, 'p03'), true); assert.equal(canReplay(s, 'p03'), false);
  assert.equal(restoreState(JSON.parse(JSON.stringify(s))).achievement.p03.run, undefined, 'a reload ends an unfinished try-again');
  noteTry(s, 'p03', 1);
  assert.deepEqual(finishReplay(s, 'p03'), { better: true, level: 'solo' });
  assert.deepEqual(s.achievement.p03, { tries: 1, hints: 1, done: true, again: 1 });
  startReplay(s, 'p03'); noteHint(s, 'p03', 3);
  assert.deepEqual(finishReplay(s, 'p03'), { better: false, level: 'solo' }, 'a worse run does not lower the record');
  assert.deepEqual(s.achievement.p03, { tries: 1, hints: 1, done: true, again: 2 });
  assert.equal(finishReplay(s, 'p03'), null);
  assert.deepEqual(s.completed, ['p03']); assert.deepEqual(s.mapHits, { 0: 3 });
  // An old finished activity (no record) can earn a level by trying again.
  s.completed.push('p01'); assert.equal(activityLevel(s, 'p01'), 'done');
  startReplay(s, 'p01'); assert.equal(finishReplay(s, 'p01').level, 'solo');
});

test('the record sheet shows words with every badge, the official wording only for the teacher, and no personal data', () => {
  const s = initialState(); noteTry(s, 'p01', 1); finish(s, 'p01');
  const student = achievementHtml(s), teacher = achievementHtml(s, { teacher: true });
  for (const name of Object.values(levelNames)) assert.ok(student.includes(name), name);
  assert.ok(student.includes('badge-solo.webp') && student.includes('다시 살펴본 횟수 1번'));
  assert.ok(!student.includes('[4과14-01]') && teacher.includes('[4과14-01]') && teacher.includes('[4과14-03]'));
  assert.ok(!/이름을|학번|<input/.test(student));
});
