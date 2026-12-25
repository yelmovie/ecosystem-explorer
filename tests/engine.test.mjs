import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, restoreState, accessible, evidenceCount, chapterDone, reachable, finalCheck, garden, gardenStep, linkFood, hungry, leavesWithout } from '../src/engine.js';
import { activities, foodEdges, chainEdges, finalElements } from '../src/data.js';
import { readFileSync } from 'node:fs';

test('normal progression requires the previous activity; admin unlock never completes work', () => {
  const state=initialState();
  assert.equal(accessible(state,'p01'),true);
  assert.equal(accessible(state,'p02'),false);
  assert.equal(accessible(state,'p10'),false);
  state.completed.push('p01');
  assert.equal(accessible(state,'p02'),true);
  assert.equal(accessible(state,'p03'),false);
  state.unlocked=true;
  assert.ok(activities.every(a=>accessible(state,a.id)));
  assert.equal(evidenceCount(state),0);
  assert.deepEqual(state.completed,['p01']);
  assert.equal(accessible(state,'p99'),false);
});
test('strategy evidence and final chapter completion are separate milestones', () => {
  const state=initialState();state.completed=['p02','p04','p06','p08','p09'];
  assert.equal(evidenceCount(state),5);
  assert.equal(chapterDone(state,4),false);
  state.completed.push('p10');assert.equal(chapterDone(state,4),true);
});
test('round trip preserves in-progress observations, experiments, and sound settings', () => {
  const state=initialState();state.music=false;state.sfx=false;state.voice=false;state.muted=true;state.musicVolume=45;state.sfxVolume=65;state.last='p04';state.drafts.p01.found=['water','sun'];
  state.drafts.p04={removed:'decomposer',prediction:'food',step:2,ran:true,answer:'leaves',restored:true,log:['decomposer:food']};
  state.drafts.p10.elements=['plants','water'];state.drafts.p10.trials=['기본 가동: 수정 필요'];
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(state))),state);
});
test('sound settings: the old single mute carries into both switches and new values keep their own', () => {
  const fresh=initialState();
  assert.deepEqual([fresh.music,fresh.sfx,fresh.musicVolume,fresh.muted],[true,true,63,false]);
  const sound=raw=>{const s=restoreState({version:1,...raw});return [s.music,s.sfx,s.musicVolume,s.muted];};
  // Saves from before the split.
  assert.deepEqual(sound({muted:true}),[false,false,63,true]);
  assert.deepEqual(sound({muted:false}),[true,true,63,false]);
  assert.deepEqual(sound({}),[true,true,63,false]);
  // Saves after the split; `muted` is written as "both off".
  assert.deepEqual(sound({muted:false,music:false,sfx:true,musicVolume:55}),[false,true,55,false]);
  assert.deepEqual(sound({muted:false,music:true,sfx:false,musicVolume:0}),[true,false,0,false]);
  assert.deepEqual(sound({muted:true,music:false,sfx:false,musicVolume:80}),[false,false,80,true]);
  // Untrusted values fall back to the defaults.
  assert.deepEqual(sound({music:'no',sfx:0,musicVolume:'loud'}),[true,true,63,false]);
  assert.deepEqual(sound({musicVolume:999}),[true,true,100,false]);
  assert.deepEqual(sound({musicVolume:-5}),[true,true,0,false]);
  assert.deepEqual(sound({musicVolume:42.4}),[true,true,42,false]);
});
test('sound settings (2026-11-20): voices get their own switch and the effects a size; older saves keep what they heard', () => {
  const fresh=initialState();
  assert.deepEqual([fresh.voice,fresh.sfxVolume],[true,100]);
  const sound=raw=>{const s=restoreState({version:1,...raw});return {sfx:s.sfx,voice:s.voice,sfxVolume:s.sfxVolume,muted:s.muted};};
  // Saves from before the voice switch: voices followed the effects switch.
  assert.deepEqual(sound({music:true,sfx:false,musicVolume:30}),{sfx:false,voice:false,sfxVolume:100,muted:false});
  assert.deepEqual(sound({music:true,sfx:true,musicVolume:30}),{sfx:true,voice:true,sfxVolume:100,muted:false});
  assert.deepEqual(sound({}),{sfx:true,voice:true,sfxVolume:100,muted:false});
  assert.deepEqual(sound({muted:true}),{sfx:false,voice:false,sfxVolume:100,muted:true});
  // New saves keep each switch on its own; `muted` means all three off.
  assert.deepEqual(sound({music:false,sfx:false,voice:true,sfxVolume:40}),{sfx:false,voice:true,sfxVolume:40,muted:false});
  assert.deepEqual(sound({music:true,sfx:true,voice:false,sfxVolume:0}),{sfx:true,voice:false,sfxVolume:0,muted:false});
  assert.deepEqual(sound({muted:true,music:false,sfx:false,voice:false}),{sfx:false,voice:false,sfxVolume:100,muted:true});
  assert.deepEqual(sound({voice:'no',sfxVolume:'loud'}),{sfx:true,voice:true,sfxVolume:100,muted:false});
  assert.deepEqual(sound({sfxVolume:999}).sfxVolume,100);
  assert.deepEqual(sound({sfxVolume:-3}).sfxVolume,0);
});
test('unknown versions and malicious, oversized, malformed save data fall back safely', () => {
  assert.deepEqual(restoreState({version:99,completed:['p10']}),initialState());
  const restored=restoreState(JSON.parse('{"version":1,"unlocked":"true","completed":["p01","p01","p99",null],"drafts":{"p04":{"removed":"other","step":99},"p05":{"edges":["plants>snake","plants>grasshopper"]},"p07":{"row":999,"picks":{"__proto__":{"polluted":true}}},"p09":{"selected":["source","clean","habitat","trees","source","unknown"]},"p10":{"elements":["water","water","missing"],"phase":"error"}}}'));
  assert.equal(restored.unlocked,false);
  assert.deepEqual(restored.completed,['p01']);assert.equal(restored.drafts.p04.step,2);assert.equal(restored.drafts.p04.removed,'decomposer');
  assert.equal(restored.drafts.p07.row,0);assert.equal({}.polluted,undefined);
  assert.deepEqual(restored.drafts.p05.edges,['plants>grasshopper']);assert.deepEqual(restored.drafts.p09.selected,['source','clean','habitat','trees']);
  assert.deepEqual(restored.drafts.p10.elements,['water']);assert.equal(restored.drafts.p10.phase,'report');
});
test('food-web paths differ after the same shock, without claiming population forecasts', () => {
  const simple=['plants','grasshopper','frog','snake'];
  assert.ok(reachable(chainEdges,simple).has('snake'));
  for(const removed of ['grasshopper','frog']){
    assert.equal(reachable(chainEdges,simple,removed).has('snake'),false);
    assert.equal(reachable(foodEdges,undefined,removed).has('snake'),true);
  }
  assert.equal(reachable(foodEdges,undefined,'plants').has('snake'),false);
  assert.equal(reachable(['plants>snake']).has('snake'),false);
});
test('corrupt activity identifiers cannot render invalid evidence or inflate exploration counts', () => {
  const state=initialState();state.drafts.p01.found=['sun','sun','unknown'];state.drafts.p07.solved=['0','55','0'];state.drafts.p07.picks={action:99,change:0,impact:'x'};state.drafts.p08.seen=['protect:after','x','protect:after'];
  const safe=restoreState(state);
  assert.deepEqual(safe.drafts.p01.found,['sun']);assert.deepEqual(safe.drafts.p07.solved,['0']);
  assert.deepEqual(safe.drafts.p07.picks,{change:0});assert.deepEqual(safe.drafts.p08.seen,['protect:after']);
});
test('a damaged half-done save always opens on a screen with a next step; finished ones and records stay as written', () => {
  const open=(drafts,more={})=>restoreState({version:1,drafts,...more}).drafts;
  assert.equal(open({p07:{row:0,solved:['0']}}).p07.row,1);assert.equal(open({p07:{row:1,solved:['1']}}).p07.row,0);assert.equal(open({p07:{row:1,solved:[]}}).p07.row,0);
  assert.equal(open({p04:{ran:true,restored:true,step:1}}).p04.restored,false);assert.equal(open({p04:{ran:true,restored:true,step:2}}).p04.restored,true);
  assert.equal(open({p06:{removed:'frog',answer:'paths',tested:['frog']}}).p06.answer,'');
  const p09={selected:['source'],back:['plants','grasshopper','frog','snake','mushroom'],reason:'trees'};
  assert.deepEqual([open({p09}).p09.back,open({p09}).p09.reason],[[],'']);
  const old=restoreState({version:1,completed:['p06'],evidence:{p06:{removed:'frog',answer:'paths'}},drafts:{p06:{removed:'frog',answer:'paths'}}});
  assert.equal(old.drafts.p06.answer,'paths');assert.equal(old.evidence.p06.answer,'paths');
});
function design() { return {elements:finalElements.map(e=>e.id).filter(e=>e!=='caterpillar'),edges:['plants>grasshopper','grasshopper>frog','grasshopper>sparrow','frog>snake','sparrow>snake'],strategies:['source','habitat','trees'],shock:false}; }
test('final mission rejects empty and cosmetic-only designs, missing roles and missing policies', () => {
  assert.equal(finalCheck({elements:[],edges:[],strategies:[],shock:false}).success,false);
  const d=design();assert.equal(finalCheck(d).success,true);
  for(const element of ['light','water','soil','fungi','plants','frog','sparrow','snake']){
    assert.equal(finalCheck({...d,elements:d.elements.filter(e=>e!==element)}).success,false,element);
  }
  assert.equal(finalCheck({...d,edges:[]}).success,false);
  assert.equal(finalCheck({...d,strategies:['clean','trees']}).success,false);
  assert.equal(finalCheck({...d,strategies:['source','habitat','clean','trees']}).success,true,'2026-12-24: care is not counted in points, more of it is never wrong');
});
test('successful initial design must be revised to survive grasshopper loss', () => {
  const d=design();assert.equal(finalCheck(d).success,true);
  d.shock=true;assert.equal(finalCheck(d).success,false);
  d.elements.push('caterpillar');assert.equal(finalCheck(d).success,false,'placing an animal is insufficient');
  d.edges.push('plants>caterpillar','caterpillar>frog','caterpillar>sparrow');
  assert.equal(finalCheck(d).success,true);
  d.elements=d.elements.filter(e=>e!=='water');assert.equal(finalCheck(d).success,false,'later changes invalidate success');
});

// 2026-12-25: the last activity is one glass dome (glass-garden.js).
test('the glass goes one step at a time from bare ground to a cared-for food web',()=>{
  const d=initialState().drafts.p10,put=(...ids)=>{d.elements.push(...ids);linkFood(d);};
  assert.equal(gardenStep(d),'world');put(...garden.world);assert.equal(gardenStep(d),'chain');
  put('snake','frog');assert.deepEqual(hungry(d),['frog']);put('grasshopper');assert.deepEqual(hungry(d),['grasshopper']);
  put('plants');assert.deepEqual(hungry(d),[]);assert.equal(gardenStep(d),'first');assert.equal(d.edges.length,3);
  assert.deepEqual(leavesWithout(d,'grasshopper'),[['frog'],['snake']],'a single chain empties wave by wave');
  d.trials.push('흔들기: 개구리, 뱀 떠남');assert.equal(gardenStep(d),'friends');
  put('sparrow');assert.deepEqual(leavesWithout(d,'grasshopper'),[['frog','sparrow'],['snake']],'one more eater is not one more food');
  put('caterpillar','fungi');assert.deepEqual(leavesWithout(d,'grasshopper'),[]);assert.equal(gardenStep(d),'shake');assert.deepEqual([...d.edges].sort(),[...foodEdges].sort());
  d.shock=true;assert.equal(gardenStep(d),'care');d.strategies=['source'];assert.equal(gardenStep(d),'care');
  d.strategies.push('habitat');assert.equal(gardenStep(d),'done');assert.equal(finalCheck(d).success,true);
});
test('a half-done old design keeps its light, water, soil and trials; a finished one is not touched',()=>{
  const old={phase:'design',initialized:true,elements:['light','soil','plants','frog','snake'],edges:['frog>snake'],strategies:['clean','source'],shock:true,tested:true,trials:['첫 시험: 먹이 길']};
  const open=restoreState({version:1,completed:['p05'],drafts:{p10:old}}).drafts.p10;
  assert.deepEqual([open.elements,open.edges,open.strategies,open.shock,open.trials],[['light','soil'],[],[],false,['첫 시험: 먹이 길']]);
  assert.equal(gardenStep(open),'world');
  open.elements.push('water','plants');open.spots={plants:[20,60],frog:['20',5],snake:[1,2,3],nobody:[1,1]};
  const again=restoreState({version:1,completed:['p05'],drafts:{p10:open}}).drafts.p10;
  assert.deepEqual(again.elements,['light','soil','water','plants'],'only the old workbench is turned over, once');assert.deepEqual(again.spots,{plants:[20,60]});
  const saved=JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json',import.meta.url),'utf8')),done=restoreState(saved);
  assert.ok(done.completed.includes('p10'));for(const key of ['elements','edges','strategies','trials','shock','phase'])assert.deepEqual(done.drafts.p10[key],saved.drafts.p10[key],key);
  assert.equal(gardenStep(done.drafts.p10),'done');
});
