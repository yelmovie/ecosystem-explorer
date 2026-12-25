import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState,restoreState } from '../src/engine.js';
import { nextCue,concepts,hints } from '../src/learning.js';
import { gardenView, gardenHints } from '../src/glass-garden.js';
import { reads } from '../src/progress.js';

test('old save records migrate to new comparison and strategy defaults',()=>{
  const state=restoreState({version:1,completed:['p01','p02'],drafts:{p06:{removed:'frog',answer:'paths'},p09:{selected:['clean'],ran:true,reason:'clean'}}});
  assert.deepEqual(state.drafts.p06.tested,[]);assert.deepEqual(state.drafts.p09.history,[]);assert.deepEqual(state.completed,['p01','p02']);
});
test('restored experiment and strategy histories remain bounded and valid',()=>{
  const state=initialState();state.drafts.p06.tested=['frog','frog','grasshopper','snake'];state.drafts.p09.history=['bad','["missing"]','["source","habitat"]'];
  const safe=restoreState(state);assert.deepEqual(safe.drafts.p06.tested,['frog','grasshopper']);assert.deepEqual(safe.drafts.p09.history,['["source","habitat"]']);
});
test('learning cues follow current experiment conditions and ask for both removal trials',()=>{
  const d=initialState().drafts;assert.match(nextCue('p04',d.p04),/예상/);d.p04.prediction='leaves';d.p04.ran=true;assert.match(nextCue('p04',d.p04),/숲이 어떻게/);d.p04.step=2;assert.match(nextCue('p04',d.p04),/달라진 것을 눌러/);
  d.p06.removed='grasshopper';d.p06.tested=['grasshopper'];assert.match(nextCue('p06',d.p06),/구슬/);reads.add('p06:grasshopper');assert.match(nextCue('p06',d.p06),/바로 왔을까/);d.p06.effects={frog:'direct',snake:'indirect'};assert.match(nextCue('p06',d.p06),/개구리가 사라지면/);
  d.p06.removed='frog';d.p06.tested.push('frog');assert.match(nextCue('p06',d.p06),/구슬/);reads.add('p06:frog');assert.match(nextCue('p06',d.p06),/왜 괜찮/);reads.clear();
});
test('every activity has its own concept and three progressively revealed hints',()=>{
  for(const[id,c]of Object.entries(concepts)){assert.equal(c.lines.length,3);if(id!=='p10')assert.equal(hints[id].length,3);assert.ok(c.title&&c.nodes.length>=3);}assert.equal(Object.keys(concepts).length,10);
  for(const lines of Object.values(gardenHints))assert.equal(lines.length,2); // p10: the guide line, then two hints for the step it is on
});
test('the glass page has every piece once and no saved text in it',()=>{
  const html=gardenView('<b>finish</b>');
  for(const id of ['light','water','soil','plants','grasshopper','frog','snake','caterpillar','sparrow','fungi'])assert.equal(html.split(`class="gg-card" data-action="garden" data-value="put:${id}"`).length,2,id);
  assert.equal(html.split('data-edge="').length-1,8);assert.ok(html.includes('<b>finish</b>'));
});
test('P04 is read in the forest: what changed is tapped, never the organism that was pulled out',async()=>{
  const { experimentView } = await import('../src/experiences.js');
  const { roles } = await import('../src/data.js');
  const ui={btn:(l,a,v)=>`<b data-action="${a}" data-value="${v}">${l}</b>`,choice:(l,a,v)=>`<b data-action="${a}" data-value="${v}">${l}</b>`,completedFooter:()=>''};
  assert.deepEqual(roles.map(r=>[r.prediction,r.place]),[['food',1],['plants',0],['leaves',2]]);
  for(const r of roles){
    const d=initialState().drafts.p04;Object.assign(d,{removed:r.id,prediction:'food',ran:true,step:2});
    let html=experimentView(d,ui);
    for(const i of [0,1,2])assert.ok(html.includes(`data-action="experiment-read" data-value="${r.id}:${i}"`));
    assert.ok(html.includes(`lab-no-${r.id}.webp`)&&html.includes('first-photo')&&!html.includes(r.result),'the picture shows it, the words come after');
    d.answer=r.prediction;d.restored=true;html=experimentView(d,ui);
    assert.ok(!html.includes('data-action="experiment-read"')&&html.includes('experiment-chain')&&html.includes('내 예상'));
  }
});
