import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState,restoreState,recovery } from '../src/engine.js';
import { nextCue,concepts,hints } from '../src/learning.js';
import { finalView } from '../src/experiences.js';
import { reads } from '../src/progress.js';

test('old save records migrate to new comparison and strategy defaults',()=>{
  const state=restoreState({version:1,completed:['p01','p02'],drafts:{p06:{removed:'frog',answer:'paths'},p09:{selected:['clean'],ran:true,reason:'clean'}}});
  assert.deepEqual(state.drafts.p06.tested,[]);assert.deepEqual(state.drafts.p09.history,[]);assert.deepEqual(state.completed,['p01','p02']);
});
test('restored experiment and strategy histories remain bounded and valid',()=>{
  const state=initialState();state.drafts.p06.tested=['frog','frog','grasshopper','snake'];state.drafts.p09.history=['bad','["missing"]','["source","habitat"]'];
  const safe=restoreState(state);assert.deepEqual(safe.drafts.p06.tested,['frog','grasshopper']);assert.deepEqual(safe.drafts.p09.history,['["source","habitat"]']);assert.deepEqual(recovery(JSON.parse(safe.drafts.p09.history[0])),[60,70,30]);
});
test('learning cues follow current experiment conditions and ask for both removal trials',()=>{
  const d=initialState().drafts;assert.match(nextCue('p04',d.p04),/예상/);d.p04.prediction='leaves';d.p04.ran=true;assert.match(nextCue('p04',d.p04),/막대/);d.p04.step=2;assert.match(nextCue('p04',d.p04),/막대를 눌러/);
  // 2026-12-22: only the first removal (메뚜기) is read on the two panels; the second goes straight on.
  d.p06.removed='grasshopper';d.p06.tested=['grasshopper'];assert.match(nextCue('p06',d.p06),/양분 달리기/);reads.add('p06:grasshopper');assert.match(nextCue('p06',d.p06),/영향을 견줘/);d.p06.effects={frog:'direct',snake:'indirect'};assert.match(nextCue('p06',d.p06),/개구리만/);d.p06.removed='frog';d.p06.tested.push('frog');assert.match(nextCue('p06',d.p06),/까닭/);reads.clear();
});
test('every activity has its own concept and three progressively revealed hints',()=>{
  for(const[id,c]of Object.entries(concepts)){assert.equal(c.lines.length,3);assert.equal(hints[id].length,3);assert.ok(c.title&&c.nodes.length>=3);}assert.equal(Object.keys(concepts).length,10);
});
test('restored final trial text cannot insert HTML into the design board',()=>{
  const d=initialState().drafts.p10;d.trials=['<img src=x onerror=alert(1)>'];
  const html=finalView(d,{btn:()=>'',choice:()=>'',icon:()=>'',tag:()=>'',webGraph:()=>''},'elements');
  // Learning illustrations are valid img tags; saved trial text must remain text.
  assert.ok(!html.includes(d.trials[0]));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.doesNotMatch(html, /<img\b[^>]*\bonerror\s*=/i);
});
test('2026-12-22: P04 is read by pressing the bar that moved most, and each role has one such bar',async()=>{
  const { experimentView } = await import('../src/experiences.js');
  const { roles } = await import('../src/data.js');
  for(const r of roles){const moved=r.metrics.map(v=>Math.abs(v-65));assert.equal(moved.filter(v=>v===Math.max(...moved)).length,1,r.id);}
  const ui={btn:(l,a,v)=>`<b data-action="${a}" data-value="${v}">${l}</b>`,choice:(l,a,v)=>`<b data-action="${a}" data-value="${v}">${l}</b>`,icon:()=>'',tag:()=>'',metrics:(v,l,r)=>r?`<b data-action="${r.action}" data-value="${r.value(0)}"></b>`:'',completedFooter:()=>''};
  const d=initialState().drafts.p04;d.prediction='food';d.ran=true;d.step=2;
  let html=experimentView(d,ui);assert.ok(html.includes('data-action="experiment-read"')&&!html.includes('data-action="experiment-answer"'),'the bars are pressed, no explanation list');
  d.answer=roles.find(r=>r.id===d.removed).prediction;d.restored=true;html=experimentView(d,ui);assert.ok(!html.includes('data-action="experiment-read"')&&html.includes('예상'));
});
