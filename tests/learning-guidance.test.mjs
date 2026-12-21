import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, restoreState, finalCheck } from '../src/engine.js';
import { activityGuidance, activityHint, learningNotes, curriculum, retryNotes } from '../src/learning.js';
import { causes, foodEdges, organisms, practiceActions } from '../src/data.js';
import { voiceLines } from '../src/voice-lines.js';

test('every activity has a core concept, misconception clarification and discussion question', () => {
  assert.deepEqual(Object.keys(learningNotes), Object.keys(curriculum));
  for (const note of Object.values(learningNotes)) {
    assert.ok(note.terms.length >= 2);
    assert.ok(note.core.length > 10);
    assert.ok(note.clarify.length > 10);
    assert.ok(note.question.endsWith('?'));
  }
});

test('guidance points to correction and the next unvisited comparison instead of a completed control', () => {
  const state = initialState();
  state.drafts.p02.groups = {tree:'nonliving',frog:'living',mushroom:'living',water:'nonliving',sun:'nonliving',soil:'nonliving',sparrow:'living',stone:'nonliving',dragonfly:'living',air:'nonliving'};
  const correction=activityGuidance('p02',state.drafts.p02);
  assert.match(correction.selector,/specimen-pick/);
  assert.equal(correction.group,true);
  state.drafts.p08.seen = ['neglect:before','neglect:after'];
  const nextComparison=activityGuidance('p08',state.drafts.p08);
  assert.match(nextComparison.selector,/time-policy.*protect/);
  assert.notEqual(nextComparison.group,true);
  state.drafts.p08.policy = 'protect';
  state.drafts.p08.seen.push('protect:before');
  assert.match(activityGuidance('p08',state.drafts.p08).selector,/time-policy.*protect/);
  state.drafts.p08.seen.push('protect:after');
  const conclusion=activityGuidance('p08',state.drafts.p08);
  assert.match(conclusion.selector,/time-answer/);
  assert.equal(conclusion.group,true);
});

test('final design guidance follows construction, connections, care and testing', () => {
  const d = initialState().drafts.p10;
  d.phase = 'design';
  assert.match(activityGuidance('p10',d,{designTab:'elements'}).selector,/element/);
  d.elements = [...organisms.map(o=>o.id),'light','water','soil','fungi'];
  assert.match(activityGuidance('p10',d,{designTab:'elements'}).selector,/design-tab.*connections/);
  d.edges = [...foodEdges];
  assert.match(activityGuidance('p10',d,{designTab:'connections'}).selector,/design-tab.*policies/);
  d.strategies = ['source','habitat'];
  assert.match(activityGuidance('p10',d,{designTab:'policies'}).selector,/final-run/);
  d.tested = true;
  assert.match(activityGuidance('p10',d).selector,/final-shock/);
  d.shock = true;
  assert.match(activityGuidance('p10',d).selector,/final-finish/);
  d.elements = d.elements.filter(id=>id!=='caterpillar');
  assert.match(activityGuidance('p10',d,{designTab:'connections'}).selector,/design-tab.*elements/);
  const cue = activityGuidance('p10',d,{designTab:'elements'});
  assert.match(cue.text,/카드.*비교/);
  assert.doesNotMatch(cue.text,/애벌레/);
  assert.match(finalCheck(d).checks[2].hint,/2 먹이 길.*비교/);
  assert.doesNotMatch(finalCheck(d).checks[2].hint,/애벌레/);
  assert.match(activityHint('p10',d,{designTab:'elements'},2),/2 먹이 길.*비교/);
});

test('deep hints follow the available observation tool and keep both conclusions open', () => {
  const { drafts } = initialState();
  assert.match(activityHint('p01',drafts.p01,{},2),/살펴보지 않은 돋보기 표시/);
  drafts.p01.current = 'mushroom';
  assert.match(activityHint('p01',drafts.p01,{},2),/세 보기.*비교/);
  assert.doesNotMatch(activityHint('p01',drafts.p01,{},2),/버섯|정답/);
  assert.match(activityHint('p04',drafts.p04,{},2),/없앨 역할.*예상 보기/);
  Object.assign(drafts.p04,{ ran:true,step:2 });
  assert.match(activityHint('p04',drafts.p04,{},2),/막대.*눌러/);
  drafts.p04.restored = true;
  assert.match(activityHint('p04',drafts.p04,{},2),/세 막대.*처음 상태/);
  assert.doesNotMatch(activityHint('p04',drafts.p04,{},2),/분해자|낙엽/);
});

test('a real-world practice plan survives reload and rejects unknown saved choices', () => {
  const state = initialState();
  assert.equal(state.drafts.p10.practice,'');
  state.drafts.p10.practice = practiceActions[0].id;
  assert.equal(restoreState(state).drafts.p10.practice,practiceActions[0].id);
  state.drafts.p10.phase = 'ending';
  assert.match(activityGuidance('p10',state.drafts.p10,{completed:true}).selector,/certificate/);
  state.drafts.p10.practice = 'unknown';
  assert.equal(restoreState(state).drafts.p10.practice,'');
  assert.equal(restoreState({version:1}).drafts.p10.practice,'');
});

test('the final report hint has a recording that matches the clue shown on arrival', () => {
  const draft = initialState().drafts.p10;
  assert.equal(voiceLines.find(line => line.id === 'hint-p10').text, activityHint('p10', draft));
});

test('role experiment hints point to evidence without exposing the observed outcome', async () => {
  const { roles } = await import('../src/data.js');
  for (const role of roles) {
    const draft = { ...initialState().drafts.p04, removed: role.id, ran: true, step: 2 };
    for (const completed of [false, true]) {
      const hint = activityHint('p04', draft, { completed }, 2);
      assert.match(hint, /세 막대/);
      assert.doesNotMatch(hint, /처음부터|처음보다|늘어난|올랐|올라야|증가|감소|낙엽/);
    }
    draft.restored = true;
    assert.match(activityHint('p04', draft, {}, 2), /세 막대.*처음 상태/);
  }
});

test('2026-12-11: wrong-try notes point back to the evidence, never at the answer', () => {
  const p07 = retryNotes.p07(['사람의 행동'], causes[0].keys);
  assert.match(p07[0], /^1칸이 달라/);
  assert.ok(p07.every(t => !t.includes('사람의 행동 칸') && !t.includes(causes[0].action[0])), 'p07 does not name the slot or its card');
  const late = [retryNotes.p06('kept')[2], retryNotes.p08('clear')[2], retryNotes.p09([], 'water')[2], retryNotes.p09([], 'none')[2]];
  for (const t of late) assert.doesNotMatch(t, /보기를 봐|가장 짧은 막대|저절로 나아지지 않았어|어떤 보기가 맞을까/);
});
