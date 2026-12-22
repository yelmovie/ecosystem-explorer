import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, restoreState, finalCheck } from '../src/engine.js';
import { specimens, roles, roleCards, foodEdges } from '../src/data.js';
import { readyToRecord, nextUnplaced, nextConnection, importFoodWeb } from '../src/progress.js';

test('automatic recording keeps the required learning evidence for every activity', () => {
  const {drafts:d}=initialState();
  for(const id of Object.keys(d))assert.equal(readyToRecord(id,d[id]),false,id);
  d.p01.found=['plant','water','sun','mushroom'];
  d.p02.groups=Object.fromEntries(specimens.map(s=>[s.id,s.type]));d.p02.transfer='nonliving';
  d.p03.roles=Object.fromEntries(roleCards.map(c=>[c.id,c.role]));d.p03.transfer='decomposer';
  Object.assign(d.p04,{ran:true,step:2,restored:true,answer:'leaves',log:['producer:food','decomposer:leaves']});
  d.p05.edges=[...foodEdges];
  Object.assign(d.p06,{tested:['grasshopper','frog'],answer:'paths',removed:''});
  d.p07.solved=['0','1'];
  Object.assign(d.p08,{seen:['neglect:before','neglect:after','protect:before','protect:after'],answer:'evidence'});
  Object.assign(d.p09,{selected:['source','habitat','trees'],ran:true,reason:'source',need:'none',history:['["clean"]','["source","habitat","trees"]']});
  for(const id of Object.keys(d).slice(0,9))assert.equal(readyToRecord(id,d[id]),true,id);
  d.p02.groups.water='living';assert.equal(readyToRecord('p02',d.p02),false);
  d.p03.roles.consumer='producer';assert.equal(readyToRecord('p03',d.p03),false);
  d.p04.restored=false;assert.equal(readyToRecord('p04',d.p04),false);
  d.p06.tested=['frog'];assert.equal(readyToRecord('p06',d.p06),false);
  d.p08.seen.pop();assert.equal(readyToRecord('p08',d.p08),false);
  d.p09.reason='clean';assert.equal(readyToRecord('p09',d.p09),false);
});

test('card progression chooses only unplaced cards without assigning answers', () => {
  const groups={};assert.equal(nextUnplaced(specimens,groups),specimens[0].id);
  for(const s of specimens)groups[s.id]='living';
  assert.equal(nextUnplaced(specimens,groups),'');
  assert.equal(readyToRecord('p02',{groups,transfer:'nonliving'}),false);
});

test('continuous connections prioritize remaining branches then the next source', () => {
  assert.equal(nextConnection(['plants>grasshopper'],'plants','grasshopper'),'plants');
  assert.equal(nextConnection(['plants>grasshopper','plants>caterpillar'],'plants','caterpillar'),'caterpillar');
  assert.equal(nextConnection(foodEdges,'sparrow','snake'),'');
  assert.equal(nextConnection(['plants>grasshopper'],'plants','grasshopper',['plants','grasshopper','frog']),'grasshopper');
});

test('import reuses earned work while preserving environmental choices and invalidating stale tests', () => {
  const s=initialState();assert.equal(importFoodWeb(s),false);
  s.completed=['p05'];s.drafts.p05.edges=[foodEdges[0]];assert.equal(importFoodWeb(s),false);
  s.drafts.p05.edges=[...foodEdges];
  Object.assign(s.drafts.p10,{elements:['light'],strategies:['source'],tested:true,shock:true});
  assert.equal(importFoodWeb(s),true);assert.equal(importFoodWeb(s),true);
  assert.equal(s.drafts.p10.edges.length,8);assert.equal(s.drafts.p10.elements.length,7);
  assert.equal(s.drafts.p10.tested,false);assert.equal(s.drafts.p10.shock,true);
  assert.deepEqual(s.drafts.p10.strategies,['source']);assert.equal(finalCheck(s.drafts.p10).success,false);
  s.drafts.p10.edges.pop();assert.equal(s.drafts.p05.edges.length,8);
  assert.equal(readyToRecord('p05',restoreState(s).drafts.p05),true);
});

// 2026-12-01: P09 is recorded only after the result bars were read (which place still needs care).
test('P09 asks for a reading of the result before the reason counts', async () => {
  const { careNeeds, needRight, restoreState } = await import('../src/engine.js');
  assert.deepEqual(careNeeds(['source','habitat']), ['forest']);
  assert.deepEqual(careNeeds(['source','habitat','trees']), []);
  assert.deepEqual(careNeeds(['clean']), ['habitat','forest']);
  const d = { selected:['clean'], ran:true, reason:'clean', history:[], need:'' };
  assert.equal(readyToRecord('p09', d), false, 'no reading yet');
  d.need = 'water'; assert.equal(needRight(d), false); assert.equal(readyToRecord('p09', d), false);
  d.need = 'forest'; assert.equal(readyToRecord('p09', d), false, '2026-12-11: one plan is not enough, it is changed and run again');
  d.history = ['["clean"]', '["clean"]']; assert.equal(readyToRecord('p09', d), false, 'the same plan twice is one plan');
  d.history = ['["source","trees"]', '["clean"]']; assert.equal(readyToRecord('p09', d), false, '2026-12-11: a right reading of a plan that still leaves care needs is not the end');
  d.selected = ['source','habitat','trees']; d.reason = 'trees'; d.history = ['["clean"]', '["source","habitat","trees"]'];
  assert.equal(readyToRecord('p09', d), false); d.need = 'none'; assert.equal(readyToRecord('p09', d), true, 'a changed plan that restores all three places, read right');
  const saved = restoreState({ version:1, drafts:{ p09:{ selected:['clean'], ran:true, reason:'clean', need:'<x>' } } });
  assert.equal(saved.drafts.p09.need, '', 'an unknown reading is dropped; an old save without one still opens');
});

test('the 「n/m」 chip counts the steps a draft has done and never goes past the end', async () => {
  const { activityProgress } = await import('../src/progress.js');
  const { initialState } = await import('../src/engine.js');
  const fresh = initialState().drafts;
  for (const id of Object.keys(fresh)) { const [n, m] = activityProgress(id, fresh[id]); assert.ok(m >= 1 && n >= 0 && n <= m, id); }
  assert.deepEqual(activityProgress('p01', { found: ['plant', 'water'], current: '' }), [2, 4]);
  assert.deepEqual(activityProgress('p10', fresh.p10), [1, 4]);
  const { readFileSync } = await import('node:fs');
  const done = JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json', import.meta.url), 'utf8')).drafts;
  for (const id of ['p01', 'p05', 'p07', 'p08']) { const [n, m] = activityProgress(id, done[id]); assert.equal(n, m, id); }
  // 2026-12-16: p02 and p03 gained cards. A save finished with the earlier cards is filled in when it is restored.
  const { restoreState } = await import('../src/engine.js');
  const restored = restoreState(JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json', import.meta.url), 'utf8'))).drafts;
  { const [n, m] = activityProgress('p02', restored.p02); assert.equal(n, m, 'p02'); assert.equal(m, specimens.length + 1); }
  assert.deepEqual(activityProgress('p02', { groups: { tree: 'living' }, transfer: '' }), [1, 11]);
  // An old finished P03 has no new-place answer: one step short in the draft, shown full on screen because it is finished (activity-screen.js).
  assert.deepEqual(activityProgress('p03', { ...done.p03, transfer: '' }), [3, 7]);
});

// 2026-12-02: P03 ends with a new place (mould on old bread); an old save that has only the three cards stays open.
test('P03 needs the new-place answer, and an unknown answer from a save is dropped', async () => {
  const { restoreState } = await import('../src/engine.js');
  const roles3 = Object.fromEntries(roleCards.map(c=>[c.id,c.role])), old3 = { producer:'producer', consumer:'consumer', decomposer:'decomposer' };
  assert.equal(roleCards.length, 6);
  for (const role of roles) assert.equal(roleCards.filter(c=>c.role===role.id).length, 2, role.id);
  assert.equal(readyToRecord('p03', { roles: old3, transfer: 'decomposer' }), false, 'three cards are no longer the whole stage');
  assert.equal(readyToRecord('p03', restoreState({ version:1, drafts:{ p03:{ roles: old3, transfer:'decomposer' } } }).drafts.p03), true, 'a P03 finished with three cards is filled in');
  assert.deepEqual(Object.keys(restoreState({ version:1, drafts:{ p03:{ roles: { producer:'producer' }, transfer:'' } } }).drafts.p03.roles), ['producer'], 'an unfinished P03 is left as it was');
  assert.equal(readyToRecord('p03', { roles: roles3, transfer: '' }), false);
  assert.equal(readyToRecord('p03', { roles: roles3, transfer: 'decomposer' }), true);
  assert.equal(restoreState({ version:1, drafts:{ p03:{ roles: roles3, transfer:'consumer' } } }).drafts.p03.transfer, '');
  assert.equal(restoreState({ version:1, completed:['p01','p02','p03'], evidence:{ p03:{ roles: roles3 } } }).completed.includes('p03'), true, 'a finished P03 stays finished');
});

// 2026-12-11 (Q4): one guessed explanation no longer records P04; two roles are taken out and explained.
test('P04 is recorded after two different roles were explained', async () => {
  const one = { removed:'decomposer', prediction:'leaves', step:2, ran:true, answer:'leaves', restored:true, log:['decomposer:leaves'] };
  assert.equal(readyToRecord('p04', one), false);
  assert.equal(readyToRecord('p04', { ...one, log:['decomposer:food','decomposer:leaves'] }), false, 'the same role twice is one role');
  assert.equal(readyToRecord('p04', { ...one, log:['producer:food','decomposer:leaves'] }), true);
  const { activityProgress } = await import('../src/progress.js');
  assert.deepEqual(activityProgress('p04', { ...one, log:['producer:food','decomposer:leaves'] }), [5, 5]);
});

// 2026-12-22: P06 compares a direct effect (개구리) with an indirect one (뱀) once the 메뚜기 run is read.
test('P06 asks for the direct and the indirect effect after the first removal is read, and old saves skip it', async () => {
  const { p06Effects, reads, activityProgress } = await import('../src/progress.js');
  const { activityGuidance, activityHint, retryNotes } = await import('../src/learning.js');
  const d = initialState().drafts.p06;
  assert.equal(p06Effects(d), false, 'nothing removed yet');
  d.removed = 'grasshopper'; d.tested = ['grasshopper']; d.predict = { grasshopper: 'A' };
  assert.equal(p06Effects(d), false, 'the run is read first');
  reads.add('p06:grasshopper');
  try {
    assert.equal(p06Effects(d), true);
    assert.match(activityGuidance('p06', d).selector, /compare-effect/);
    assert.match(activityHint('p06', d, {}, 1), /화살표/); assert.match(activityHint('p06', d, {}, 2), /직접.*간접/);
    assert.deepEqual(activityProgress('p06', d), [1, 4]);
    d.effects.frog = 'direct'; assert.equal(p06Effects(d), true, 'one of two');
    d.effects.snake = 'direct'; assert.equal(p06Effects(d), true, 'a wrong value never counts');
    d.effects.snake = 'indirect'; assert.equal(p06Effects(d), false);
    assert.match(activityGuidance('p06', d).selector, /compare-predict/);
    assert.deepEqual(activityProgress('p06', d), [2, 4]);
  } finally { reads.clear(); }
  // A save finished before this step has no effects: it stays finished, full on the chip, and is not asked again.
  const old = { removed: 'frog', answer: 'paths', tested: ['grasshopper', 'frog'] };
  assert.equal(p06Effects(old), false); assert.equal(readyToRecord('p06', old), true); assert.deepEqual(activityProgress('p06', old), [4, 4]);
  // Both removals tried before the step existed, reason not chosen yet: the step comes before the reason.
  assert.equal(p06Effects({ removed: '', answer: '', tested: ['grasshopper', 'frog'] }), true);
  for (const who of ['frog', 'snake']) { const notes = retryNotes.p06effect(who); assert.equal(notes.length, 3); assert.ok(notes.every(t => !/직접|간접/.test(t)), 'a retry points at the arrows, not at the answer'); }
});

test('a quick tap on the same spot is dropped; another spot, the keyboard and auto-play never are', async () => {
  const { bounced } = await import('../src/interactions.js');
  const last = { t: 1000, x: 200, y: 300 }, tap = (ms, x = 200, y = 300, detail = 1) => ({ detail, timeStamp: 1000 + ms, clientX: x, clientY: y });
  assert.equal(bounced(tap(30), last), true);
  assert.equal(bounced(tap(299, 220, 310), last), true, 'a finger never lands on quite the same point');
  assert.equal(bounced(tap(300), last), false);
  assert.equal(bounced(tap(120, 420, 300), last), false, 'the second organism of a link');
  assert.equal(bounced(tap(1, 200, 300, 0), last), false, 'keyboard or auto-play');
  assert.equal(bounced(tap(5), { t: -1e9, x: 0, y: 0 }), false, 'the first tap of a visit');
});
