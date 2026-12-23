// P09 「물가 되살리기」 (2026-12-24): no points. The places are healed in any order, the living things return in food order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialState, restoreState, backIds, canReturn, comeBack, placeReady, allBack } from '../src/engine.js';
import { readyToRecord, activityProgress } from '../src/progress.js';
import { nextMove, restoreView, resetSession, session, litter } from '../src/restore-day.js';

const fresh = () => initialState().drafts.p09;
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('a living thing returns only after its food; the mushroom may come at any time', () => {
  const d = fresh();
  for (const id of ['grasshopper', 'frog', 'snake', 'sparrow', 'fish', '']) assert.equal(comeBack(d, id), false, id);
  assert.deepEqual(d.back, []);
  assert.ok(canReturn('mushroom', []) && canReturn('plants', []));
  for (const id of ['plants', 'grasshopper', 'mushroom', 'frog']) assert.equal(comeBack(d, id), true, id);
  assert.equal(comeBack(d, 'frog'), false, 'nobody comes twice');
  assert.equal(d.ran, false);
  comeBack(d, 'snake'); assert.ok(allBack(d) && d.ran);
});

test('the river is recorded after all three places, all five living things and the reason', () => {
  const d = fresh(), steps = [];
  const look = () => steps.push(activityProgress('p09', d)[0]);
  look(); for (const id of ['trees', 'source', 'clean']) { d.selected.push(id); look(); }
  assert.ok(placeReady(d)); for (const id of backIds) comeBack(d, id); look();
  assert.equal(readyToRecord('p09', d), false, 'the reason is still open');
  d.reason = 'source'; look();
  assert.equal(readyToRecord('p09', d), true);
  assert.deepEqual(steps, [0, 1, 2, 3, 4, 5]);
});

test('saves: who came back is kept in a possible order, a river finished in the point game opens as finished', () => {
  const back = list => restoreState({ version: 1, drafts: { p09: { selected: ['source', 'clean', 'trees'], back: list } } }).drafts.p09.back;
  assert.deepEqual(back(['plants', 'grasshopper', 'plants', 'x', 7]), ['plants', 'grasshopper']);
  assert.deepEqual(back(['snake', 'frog', 'mushroom']), ['mushroom'], 'an order the food chain cannot give is dropped');
  assert.deepEqual(back('snake'), []);
  const old = { selected: ['source', 'habitat', 'trees'], ran: true, reason: 'habitat', need: 'none', history: ['["clean"]', '["source","habitat","trees"]'] };
  const done = restoreState({ version: 1, completed: ['p09'], evidence: { p09: old }, drafts: { p09: old } });
  assert.ok(done.completed.includes('p09') && allBack(done.drafts.p09));
  assert.deepEqual([done.evidence.p09.selected, done.evidence.p09.reason, done.evidence.p09.history], [old.selected, 'habitat', old.history]);
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(done))), done, 'loading it again changes nothing');
  const half = restoreState({ version: 1, drafts: { p09: old } }).drafts.p09;
  assert.equal(readyToRecord('p09', half), false);
  assert.deepEqual(activityProgress('p09', half)[0], 2, 'the places chosen before stay healed');
});

test('the next move walks every place and never gives away the food order or the reason', () => {
  resetSession(); const d = fresh();
  assert.match(nextMove(d).play, /^go:source/); assert.equal(session.draft, d);
  session.place = 'source'; assert.equal(nextMove(d).play, 'tool:filter'); session.tool = 'fish'; assert.equal(nextMove(d).play, 'tool:filter');
  session.tool = 'filter'; assert.equal(nextMove(d).play, 'spot:pipe');
  d.selected = ['source']; session.place = 'clean'; session.litter.add(0); assert.equal(nextMove(d).play, 'litter:1');
  d.selected.push('clean'); session.place = 'trees'; assert.equal(nextMove(d).play, 'hole:0'); session.holes[0] = 1; assert.match(nextMove(d).text, /물을 줘/);
  d.selected.push('trees'); assert.ok(nextMove(d).pause && !nextMove(d).play);
  for (const id of backIds) comeBack(d, id); assert.ok(nextMove(d).pause && !nextMove(d).play);
  assert.equal(nextMove(fresh()).play, 'go:source', 'another draft starts with clean hands'); assert.equal(session.litter.size, 0);
});

test('every control of the river has a name, and no points, coins or budget are left in the app', () => {
  const html = restoreView(), buttons = html.match(/<button[^>]*>/g);
  assert.ok(buttons.length > litter.length + 15);
  for (const b of buttons) assert.match(b, /aria-label="[^"]+"/);
  for (const file of ['data', 'learning', 'experiences', 'activity-screen', 'app-actions', 'teaching-content', 'restore-day', 'app-pages', 'engine', 'progress', 'concept-recall'])
    assert.doesNotMatch(read(`src/${file}.js`), /\d포인트|동전|한정된 자원|자원 안에서|남은 자원|strategyCost|cost:/, file);
});
