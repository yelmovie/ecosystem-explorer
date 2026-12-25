import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, restoreState, garden, linkFood } from '../src/engine.js';
import { activityGuidance, activityHint, learningNotes, curriculum, retryNotes } from '../src/learning.js';
import { causes, practiceActions } from '../src/data.js';
import { voiceLines } from '../src/voice-lines.js';
import { reads } from '../src/progress.js';
import { session } from '../src/glass-garden.js';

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
  // p08: push the handle → tap two changed places (their spots are never pointed at) → the other river.
  const river=state.drafts.p08,cue=()=>activityGuidance('p08',river);
  try{
    assert.match(cue().selector,/comparison-handle/);
    Object.assign(river,{seen:['neglect:before','neglect:after'],position:100});
    assert.equal(cue().selector,'');assert.match(cue().text,/두 곳/);
    reads.add('p08:neglect:water');assert.equal(cue().selector,'');assert.match(cue().text,/하나 더/);
    reads.add('p08:neglect:litter');assert.match(cue().selector,/time-policy.*protect/);
    Object.assign(river,{policy:'protect',position:0});assert.match(cue().selector,/comparison-handle/);
  }finally{reads.clear();}
});

test('the glass guides one step at a time and its hints never name the missing piece', () => {
  const d = initialState().drafts.p10, cue = () => activityGuidance('p10', d), deeper = () => [1, 2].map(level => activityHint('p10', d, {}, level));
  d.phase = 'design';
  assert.match(cue().selector, /gg-card/); assert.match(cue().text, /무엇이 필요할까/);
  for (const text of deeper()) assert.doesNotMatch(text, /햇빛|흙|연못/);
  d.elements = [...garden.world, 'snake']; linkFood(d);
  assert.match(cue().text, /배고픈 동물/); assert.match(deeper()[0], /배고파/);
  d.elements = [...garden.world, ...garden.chain]; linkFood(d);
  assert.equal(cue().selector, '.gg-shake');
  d.trials = ['흔들기: 개구리, 뱀 떠남'];
  assert.match(cue().text, /어떻게 할까/); assert.match(cue().selector, /gg-guess/);
  for (const text of deeper()) assert.doesNotMatch(text, /애벌레/);
  d.elements.push('caterpillar'); linkFood(d);
  assert.match(cue().text, /먹이 길을 늘려/);
  d.elements = [...garden.world, ...garden.chain, ...garden.friends]; linkFood(d);
  assert.match(cue().text, /찾아 눌러/); for (const text of deeper()) assert.doesNotMatch(text, /애벌레/);
  Object.assign(session, { draft: d, answered: true, look: '' }); assert.match(cue().text, /다시 흔들어/);
  d.shock = true;
  assert.match(cue().selector, /gg-care/); assert.match(deeper()[1], /살 곳/);
  d.strategies = [...garden.care];
  assert.match(cue().selector, /final-finish/);
});

test('deep hints follow the available observation tool and keep both conclusions open', () => {
  const { drafts } = initialState();
  assert.match(activityHint('p01',drafts.p01,{},2),/살펴보지 않은 돋보기 표시/);
  drafts.p01.current = 'mushroom';
  assert.match(activityHint('p01',drafts.p01,{},2),/세 보기.*비교/);
  assert.doesNotMatch(activityHint('p01',drafts.p01,{},2),/버섯|정답/);
  assert.match(activityHint('p04',drafts.p04,{},2),/없앨 역할.*예상 보기/);
  Object.assign(drafts.p04,{ ran:true,step:2 });
  assert.match(activityHint('p04',drafts.p04,{},2),/처음.*사진.*눌러/);
  drafts.p04.restored = true;
  assert.match(activityHint('p04',drafts.p04,{},2),/「처음」 사진/);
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
      assert.match(hint, /「처음」 사진/);
      assert.doesNotMatch(hint, /처음보다|늘어난|올랐|올라야|증가|감소|낙엽/);
    }
    draft.restored = true;
    assert.match(activityHint('p04', draft, {}, 2), /「처음」 사진/);
  }
});

test('2026-12-11: wrong-try notes point back to the evidence, never at the answer', () => {
  const p07 = retryNotes.p07(['사람의 행동'], causes[0].keys);
  assert.match(p07[0], /^1칸이 달라/);
  assert.ok(p07.every(t => !t.includes('사람의 행동 칸') && !t.includes(causes[0].action[0])), 'p07 does not name the slot or its card');
  const late = [retryNotes.p06('kept')[2], retryNotes.p08('neglect')[2]];
  for (const t of late) assert.doesNotMatch(t, /보기를 봐|가장 짧은 막대|저절로 나아지지 않았어|어떤 보기가 맞을까/);
});
