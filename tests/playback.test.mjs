import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, finalCheck, garden, linkFood } from '../src/engine.js';
import { reads } from '../src/progress.js';
import { playbackStep, playbackDelay } from '../src/playback.js';
import { session } from '../src/glass-garden.js';

test('playback never classifies, connects a food web, or solves a causal question',()=>{
  const state=initialState(),before=structuredClone(state);
  for(const id of ['p02','p03','p05','p07'])assert.equal(playbackStep(id,state.drafts[id],0).kind,'pause');
  assert.deepEqual(state,before);
});
test('observation playback opens a clue and waits for the learner to answer',()=>{
  const d=initialState().drafts.p01;
  assert.deepEqual(playbackStep('p01',d,0).action,'observe');
  d.current='plant';assert.equal(playbackStep('p01',d,1).kind,'pause');
  d.found=['plant'];assert.equal(playbackStep('p01',d,0).value,'water');
});
test('experiment playback requires a prediction and stops at reflection',()=>{
  const d=initialState().drafts.p04;
  assert.equal(playbackStep('p04',d,0).kind,'pause');
  Object.assign(d,{ran:true,prediction:'leaves'});
  assert.equal(playbackStep('p04',d,0).action,'experiment-advance');
  d.step=2;assert.equal(playbackStep('p04',d,2).kind,'pause');
  d.restored=true;assert.equal(playbackStep('p04',d,3).kind,'pause');assert.equal(d.answer,'');
});
test('comparison playback leaves prediction, effect order, prey and reasoning to the learner',()=>{
  const d=initialState().drafts.p06;
  function paused(message) {
    const before=structuredClone(d), step=playbackStep('p06',d);
    assert.equal(step.kind,'pause');assert.match(step.message,message);assert.deepEqual(d,before);
  }
  reads.clear();
  try {
    paused(/예상을 먼저/);
    d.predict.grasshopper='B';d.removed='grasshopper';d.tested=['grasshopper'];paused(/직접 골라/);
    reads.add('p06:grasshopper');paused(/직접 골라/);
    d.effects={frog:'direct',snake:'indirect'};paused(/직접 골라/);
    d.removed='frog';d.tested.push('frog');reads.add('p06:frog');paused(/직접 골라/);
    assert.equal(d.answer,'');
  } finally { reads.clear(); }
});
test('time playback prepares both changes, uses one clock and leaves the discoveries to the student',()=>{
  const d=initialState().drafts.p08;
  for(const id of ['water','trees']){
    const step=playbackStep('p08',d,0);
    assert.equal(step.action,'river-care');assert.equal(step.value,id);d.care.push(step.value);
  }
  for(const position of [25,50,75,100]){
    const step=playbackStep('p08',d,1);
    assert.equal(step.action,'time-jump');assert.equal(+step.value,position);d.position=position;
  }
  assert.equal(playbackStep('p08',d,2).kind,'pause');assert.equal(d.answer,'');assert.deepEqual(d.finds,{});
});
test('river playback heals the places but leaves the food order and the reason to the class',()=>{
  const d=initialState().drafts.p09;
  assert.equal(playbackStep('p09',d,0).action,'restore');assert.equal(playbackStep('p09',d,0).value,'go:source');
  d.selected=['source','clean','trees'];assert.equal(playbackStep('p09',d,0).kind,'pause');
  d.back=['plants','grasshopper','frog','snake','mushroom'];assert.equal(playbackStep('p09',d,1).kind,'pause');assert.equal(d.reason,'');
});
test('glass playback places the living things and shakes, but every question is left to the class',()=>{
  const d=initialState().drafts.p10,step=()=>playbackStep('p10',d,0);
  assert.equal(step().kind,'pause');d.phase='design';assert.equal(step().kind,'pause');
  d.elements=[...garden.world];assert.deepEqual([step().action,step().value],['garden','put:plants']);
  d.elements.push(...garden.chain);linkFood(d);assert.equal(step().value,'shake');
  d.trials=['흔들기: 개구리, 뱀 떠남'];assert.equal(step().kind,'pause');
  d.elements.push('caterpillar');assert.equal(step().value,'put:sparrow');
  d.elements.push('sparrow','fungi');linkFood(d);assert.equal(step().kind,'pause');
  Object.assign(session,{draft:d,answered:true,look:''});assert.equal(step().value,'shake');
  d.shock=true;assert.equal(step().kind,'pause');assert.deepEqual(d.strategies,[]);
  d.strategies=[...garden.care];assert.equal(finalCheck(d).success,true);assert.equal(step().kind,'pause');
});
test('speed selection changes only bounded pacing',()=>{
  assert.equal(playbackDelay(.5),1800);assert.equal(playbackDelay(1),900);assert.equal(playbackDelay(2),450);
  assert.equal(playbackDelay(99),900);assert.equal(playbackDelay(NaN),900);
});
