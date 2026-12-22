import { roles, predictions, decomposerExplanation, finalElements, organisms, strategies, causes, chainEdges, foodEdges, pathPredictions } from './data.js';
import { finalCheck, strategyCost, reachable, recovery, careNeeds, needRight } from './engine.js';
import { specimenArt, riverArt, restorationBoard, clueArt, causeArt } from './visuals.js';
import { experimentLabels, experimentSummary, careLine } from './metrics.js';
import { foodEvidence } from './learning.js';
import { readyToRecord, rolesTried, plansTried, reads, p06Unread, p06Effects } from './progress.js';
const htmlText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// P04: the model picture itself shows what a missing role does (grass gone or spreading, animals weak, leaves piling up);
// the bars repeat the same three things. --k (0 → 1) is how far the change has gone.
const tankNames={producer:'풀',consumer:'메뚜기·개구리',decomposer:'버섯'};
export function experimentView(d, ui) {
  const {btn,choice,metrics,completedFooter}=ui;
  const role=roles.find(r=>r.id===d.removed);
  // 2026-12-22: the model keeps showing the change after it is read (the comparison sits beside it); a new role resets it.
  const live=d.ran,k=live?d.step/2:0;
  const vals=live?role.metrics.map(v=>Math.round(65+(v-65)*k)):[65,65,65];
  const phase=!d.ran?'prediction':d.step<2?'running':!d.restored?'restore':'reflection';
  const explained=d.restored&&d.answer===role.prediction,reading=d.ran&&d.step===2&&!explained;
  const guess=predictions.find(([id])=>id===d.prediction)?.[1]||'';
  const mine=guess?`<p class="experiment-prediction"><small>내 예상</small> ${guess}</p>`:'';
  // 2026-12-11: the role tried before stays in one short line, so the two experiments can be compared.
  const short={producer:'동물의 먹이가 줄었어',consumer:'풀이 늘었어',decomposer:'낙엽이 쌓였어'};
  const earlier=roles.filter(r=>r.id!==role.id&&(d.log||[]).some(x=>String(x).startsWith(r.id+':'))).map(r=>`<p class="experiment-earlier"><small>앞 실험</small> ${tankNames[r.id]}을 뺐더니 ${short[r.id]}.</p>`).join('');
  const control=!d.ran?
    `<p class="experiment-ask"><b>${tankNames[role.id]}(${role.name})</b>이 사라지면 어떻게 될까?</p><div class="choices" role="group" aria-label="내 예상">${predictions.map(([id,t])=>choice(t,'prediction',id,d.prediction===id)).join('')}</div>`:
    d.step<2?
    `${mine}<p class="experiment-wait" role="status"><span class="experiment-spinner" aria-hidden="true"></span>실험 중</p>`:
    explained?
    `<div class="experiment-compare"><p><small>내 예상</small><span>${guess||'고르지 않았어.'}</span></p><p><small>모형에서 본 것</small><span>${role.result}</span></p>\
<b class="${d.prediction===role.prediction?'match':'differ'}">${d.prediction===role.prediction?'예상과 같았어!':'예상과 달랐어. 그래서 직접 해 보고 확인하는 거야.'}</b></div>\
${role.id==='decomposer'?`<p class="experiment-explanation">${decomposerExplanation}</p>`:''}${earlier}${btn('다른 역할 실험','remove-role',roles[(roles.indexOf(role)+1)%3].id,rolesTried(d)<2&&!ui.done?'button primary':'text-button')}`:
    // 2026-12-22: the student reads the graph itself: the words beside the bars stay hidden and the bar is pressed.
    // The explanation question that repeated the three prediction sentences is gone; the reading opens the comparison.
    `${mine}<p class="experiment-ask">짙은 선(처음)에서 가장 멀리 간 막대를 눌러 봐.</p>`;
  const being=r=>`${r.id==='consumer'?`<span class="tank-pair">${specimenArt('grasshopper')}${specimenArt('frog')}</span>`:specimenArt(r.id)}<small>${tankNames[r.id]}<i>${r.name}</i></small>`;
  const mood=r=>live&&r.id===d.removed?'removed':live&&d.removed==='producer'&&r.id==='consumer'?'hungry':live&&d.removed==='consumer'&&r.id==='producer'?'thriving':'';
  const extras=live&&d.removed==='consumer'?[1,2,3].map(n=>`<span class="tank-extra grass-more g${n}">${specimenArt('plants')}</span>`).join(''):
    live&&d.removed==='decomposer'?[1,2,3].map(n=>`<span class="tank-extra leaf-pile l${n}">${specimenArt('leaves')}</span>`).join(''):'';
  return `<div class="experiment-layout" data-phase="${phase}"><section class="experiment-controls">${control}</section><section class="experiment-tank"><div class="tank-heading"><b>생태계 모형</b>\
<span class="experiment-state" role="status">${!d.ran?'처음 상태':d.step<2?`관찰 ${d.step}/2`:explained?'✓ 확인한 변화':'관찰 끝'}</span></div><div class="tank-scene" data-removed="${live?role.id:''}" style="--k:${k}">\
<img class="experiment-backdrop" src="./assets/learning-v2/forest-floor-lab-v3.webp" alt="" width="1280" height="720" aria-hidden="true">\
<span class="tank-sun">${specimenArt('sun')}</span>${extras}${roles.map(r=>!d.ran?btn(being(r),'remove-role',r.id,`tank-being pullable ${d.removed===r.id?'pulled':''}`,
  `data-drag="pull" data-item="${r.id}" aria-pressed="${d.removed===r.id}" aria-label="${tankNames[r.id]}(${r.name}) 모형에서 빼기"`):`<span class="tank-being ${mood(r)}">${being(r)}</span>\
`).join('')}${!explained?`<div class="pull-bin${d.ran?' holding':''}" ${d.ran?'':'data-drop="pull" data-group="bin"'} aria-hidden="true"><span>${specimenArt(role.id==='consumer'?'grasshopper':role.id)}</span>\
<b>${d.ran?'뺀 생물':'뺄 생물'} · ${role.name}</b></div>`:''}</div>${metrics(vals,experimentLabels,reading?{action:'experiment-read',value:i=>`${role.id}:${i}`}:null)}<details class="stage-note"><summary>모형 안내</summary><p>다른 조건을 같게 두고 같은 역할의 생물을 모두 빼 본 모형이야. 짙은 세로선은 처음 상태야. 막대는 변화 방향을 \
나타내는 모형값이야. 실제 양분의 양·개체수·백분율을 잰 값은 아니야. 실제 변화의 크기와 걸리는 시간은 환경에 따라 달라.</p></details></section></div>${completedFooter('p04',
  // a save recorded before 12-11 with one role keeps its completed footer
  ui.done?d.step===2&&d.restored&&d.answer===role.prediction:readyToRecord('p04',d),'실험 기록하기')}`;
}

// P06 before both trials: the student's own prediction stays beside the models, then the next prediction is asked.
function predictionBox(d,choice) {
  const predict=d.predict||{},name=id=>organisms.find(o=>o.id===id).name;
  const next=['grasshopper','frog'].find(id=>!d.tested.includes(id)),shown=next&&predict[next]?next:d.removed;
  // 2026-12-11: after each removal the student reads the two panels first; the verdict and the next step come after.
  // 2026-12-22: the reading is now run, not picked: the nutrient run crosses A and then B with the same organism gone.
  if(p06Unread(d))return `<div class="reflection inline-reflection run-call"><p><b>${name(d.removed)}</b>가 사라졌어. 양분이 뱀까지 갈 수 있을까?</p>\
<button type="button" class="button primary nr-start" data-action="p06-run" data-value="${d.removed}">▶ 양분 달리기</button></div>`;
  const mine=predict[shown]?`<p class="compare-prediction" role="status"><b>내 예상</b> ${pathPredictions.find(([id])=>id===predict[shown])[1]} ${shown===d.removed?`<span class="prediction-verdict">\
${predict[shown]==='A'?'예상대로야. A만 뱀까지 가는 길이 끊겼어.':'예상과 달랐어. B에는 뱀까지 가는 길이 남았어.'}</span>`:`이제 ${name(shown)}를 빼서 확인해 봐.`}</p>`:'';
  const ask=next&&!predict[next]?`<div class="choices" role="group" aria-label="${name(next)}를 빼기 전 내 예상">${pathPredictions.map(([id,text])=>choice(text,'compare-predict',`${next}:${id}`)).join('')}</div>`:'';
  return mine||ask?`<div class="reflection inline-reflection">${mine}${ask}</div>`:'';
}

// 2026-12-22: one organism is fewer, two effects are compared. 개구리 eats 메뚜기 (one arrow: direct); 뱀 is reached through
// 개구리 and 참새 (two arrows: indirect). A compared row shows its result, so the two end up side by side.
const effectRows=[['frog','개구리','개구리가 받는 영향','메뚜기를 먹어.','먹이인 메뚜기가 바로 줄어.'],['snake','뱀','뱀이 받는 영향','개구리와 참새를 먹어.','개구리와 참새를 거쳐서 먹이가 줄 수 있어.']];
const effectNames={direct:'직접 영향',indirect:'간접 영향'};
function effectBox(d,choice,icon) {
  const got=d.effects||{};
  return `<div class="reflection inline-reflection effect-compare"><p><b>메뚜기</b>가 줄면 누가 어떻게 영향을 받을까?<small>바로 받으면 <b>직접</b>, 다른 생물을 거쳐서 받으면 <b>간접</b> 영향이야.</small></p>\
${effectRows.map(([id,name,label,eats,why])=>`<div class="effect-row${got[id]?' done':''}" role="group" aria-label="${label}"><p>${specimenArt(id)}<span><b>${name}</b> ${got[id]?`${icon('check')}<em>${effectNames[got[id]]}</em> ${why}`:eats}</span></p>\
${got[id]?'':`<div class="effect-picks">${Object.entries(effectNames).map(([key,text])=>choice(text,'compare-effect',`${id}:${key}`)).join('')}</div>`}</div>`).join('')}</div>`;
}
export function compareView(d,ui) {
  const {btn,choice,icon,webGraph,completedFooter}=ui;
  const simple=['plants','grasshopper','frog','snake'];
  // While the effects are compared both panels show 메뚜기 gone (a save from before this step may hold another state).
  const effects=p06Effects(d),removed=effects?'grasshopper':d.removed,got=d.effects||{};
  const compared=!effects&&d.answer!=='paths'&&got.frog&&got.snake?`<p class="compare-prediction effect-summary" role="status"><b>영향 비교</b> 개구리는 바로(직접), 뱀은 개구리와 참새를 거쳐서(간접) 영향을 받을 수 있어.</p>`:'';
  const reflection=effects?effectBox(d,choice,icon):compared+(d.tested.length===2&&!p06Unread(d)?`<div class="reflection inline-reflection"><div class="choices" role="group" aria-label="두 모형의 반응이 다른 까닭">${choice('B에는 사라진 생물을 거치지 않는 다른 먹이 길이 있어.','compare-answer','paths',
  d.answer==='paths')}${choice('B에서는 그 생물을 빼지 않아서 길이 남았어.','compare-answer','kept',false)}${choice('생물의 종류가 많으면 어떤 변화에도 항상 안전해.','compare-answer','always',false)}</div></div>`:predictionBox(d,choice));
  return `<div class="compare-grid">${[['A','한 갈래 먹이사슬',chainEdges,simple],['B','여러 갈래 먹이그물',foodEdges,organisms.map(o=>o.id)]].map(([id,title,edges,active])=>{const hasPath=!removed||reachable(edges,active,
  removed).has('snake');return `<section class="compare-panel"><h3><span>${id}</span>${title}</h3>${webGraph(edges,{active,removed,action:null,small:true,graphId:id,tap:['grasshopper','frog'],
  tapAction:'compare-remove'})}<p class="comparison-result ${removed?(hasPath?'path-remains':'path-lost'):''}"><span>뱀까지 남은 먹이 길</span><b>${removed?(hasPath?'✓ 있음':'× 없음'):'제거 전'}</b></p></section>`;}).join('')}</div>\
<div class="compare-reflection">${reflection}${completedFooter('p06',d.answer==='paths','비교 기록하기')}<details class="stage-note"><summary>비교 모형 안내</summary>\
<p>실선은 이어진 먹이 길, 점선은 끊긴 먹이 길이야. 실제 생태계에는 물·기후·서식처 같은 조건도 영향을 줘.</p></details></div>`;
}

export function timeReflection(d,ui) {
  const {choice,completedFooter}=ui;
  if(d.seen.length<4)return `<div class="time-reading"><h3>관찰 지점</h3><div class="time-observation-points"><p><b>물:</b> <span>배수구 아래의 색과 쓰레기</span></p><p><b>숨을 곳:</b> <span>그루터기 주변의 풀</span></p></div>\
<details class="stage-note"><summary>그림 안내</summary><p>변화의 방향을 보여 주는 그림이야. 실제 회복 시간을 뜻하지 않아.</p></details></div>`;
  return `<div class="reflection inline-reflection"><div class="choices" role="group" aria-label="비교해서 알게 된 사실">${choice('오염원과 서식처를 돌본 쪽에서 생활 조건이 나아졌어.','time-answer','evidence',
  d.answer==='evidence')}${choice('대책 없이 지낸 물가도 시간이 지나 맑아졌어.','time-answer','clear',false)}${choice('대책이 없어도 모든 생태계는 곧 똑같이 회복돼.','time-answer','automatic',false)}</div></div>${completedFooter('p08',d.answer==='evidence','시간 변화 기록하기')}`;
}

export function timeView(d,ui) {
  const {btn}=ui;
  const done=p=>d.seen.includes(`${p}:before`)&&d.seen.includes(`${p}:after`);
  const policy=(id,label)=>btn(`<span class="time-policy-art">${id==='neglect'?ui.icon('clock'):specimenArt('sapling')}</span><span><b>${label}</b>${done(id)?'<small>✓ 전후를 봤어</small>':''}</span>`,'time-policy',id,
  `time-policy-card ${d.policy===id?'selected':''} ${done(id)?'seen':''}`,`aria-pressed="${d.policy===id}"`);
  return `<div class="time-tools">${policy('neglect','대책 없이 지낸 물가')}${policy('protect','오염원 줄이기 + 서식처 보호')}</div><section class="time-visual" aria-label="같은 물가의 전후 비교"><div class="time-scene-captions"><b>변화 후</b>\
<span>변화 전</span></div><div class="time-scene scene">${riverArt('before')}<div class="changed-scene ${d.policy}" style="clip-path:inset(0 ${100-d.position}% 0 0)">${riverArt(d.policy)}</div>\
<div class="comparison-handle" style="--handle-position:${d.position}%" aria-hidden="true"><span>↔</span></div></div><label class="sr-only" for="time-range">전후 비교</label><div class="time-scrub-controls">\
<input id="time-range" aria-label="전후 비교 슬라이더" type="range" min="0" max="100" value="${d.position}"></div><div class="time-observation sr-only"><b>배수구의 물 · 그루터기의 풀</b><span>확인한 장면 ${d.seen.length}/4</span></div>\
</section><div class="time-reflection">${timeReflection(d,ui)}</div>`;
}

export function finalView(d, ui, tab) {
  const {btn,choice,icon,webGraph,savedWeb}=ui,result=finalCheck(d);
  const tabs=[['elements','1 요소','sun'],['connections','2 먹이 길','web'],['policies','3 보전 대책','leaf']];
  const elementCard=e=>btn(`<span>${specimenArt(e.id)}</span><b>${e.name}</b>${d.elements.includes(e.id)?'<i>✓</i>':''}`,'element',e.id,`element ${d.elements.includes(e.id)?'selected':''}`,
  `data-drag="element" data-item="${e.id}" aria-pressed="${d.elements.includes(e.id)}" aria-label="${e.name} ${d.elements.includes(e.id)?'거두기':'배치'}"`);
  const foodGuide=`<p class="connection-how">먹히는 생물을 누른 뒤 먹는 생물을 눌러 이어.</p><details class="compact-food-guide" open><summary>먹이 수첩</summary><div>${organisms.map(o=>`<p><b>${specimenArt(o.id,'inline-art')} ${o.name}</b><span>${foodEvidence[o.id]}</span></p>`).join('')}</div></details>`;
  const palette=tab==='elements'?
    `${savedWeb&&!foodEdges.every(edge=>d.edges.includes(edge))?`<div class="saved-web-import">${btn('내 먹이그물 가져오기','final-import','',
    'button secondary')}</div>`:''}<div class="element-grid organism-elements">${finalElements.slice(0,6).map(elementCard).join('')}</div><div class="element-grid environment-elements">${finalElements.slice(6).map(elementCard).join('')}</div>`:
    tab==='connections'?`<div class="connection-tools"><b class="connection-count">연결 ${d.edges.length}/8</b>${btn(`${icon('reset')} 마지막 선 지우기`,'final-undo','','button',d.edges.length?'':'disabled')}</div>${foodGuide}`:
    `<div class="palette-budget">남은 자원 <b>${6-strategyCost(d.strategies)}/6</b></div><div class="choices policy-choices">${strategies.map(s=>choice(`${specimenArt(s.id,'inline-art')} ${s.name} · 2`,'final-strategy',s.id,d.strategies.includes(s.id))).join('')}</div>`;
  const feedback=d.tested?result.success?
    `<b class="test-success">✓ ${d.shock?'메뚜기 없이도 먹이 길이 이어져!':'첫 시험 통과'}</b>`:
    `<div class="diagnosis-chips" aria-label="시험 결과">${result.checks.map(c=>`<span class="${c.ok?'ok':'needs-work'}">${icon(c.ok?'check':'info')}<span class="sr-only">${c.ok?'통과: ':'다시 보기: '}</span>${c.name}</span>`).join('')}</div>`:'';
  const environment=finalElements.slice(6).filter(e=>d.elements.includes(e.id));
  return `<div class="design-tabs" role="group" aria-label="생태계 설계 단계">${tabs.map(([id,t,art])=>btn(`${icon(art)}${t}`,'design-tab',id,`button ${tab===id?'selected':''}`,`aria-pressed="${tab===id}"`)).join('')}</div>\
<div class="final-layout"><aside class="element-palette" data-tab="${tab}" aria-label="${tabs.find(([id])=>id===tab)[1]}">${palette}</aside><section class="design-area">\
<div class="final-habitat" data-drop="element" data-group="habitat"><div class="environment-tokens">\
${d.shock?'<b class="design-stage-label">메뚜기 없이 시험</b>':''}${environment.map(e=>`<span>${specimenArt(e.id)} ${e.name}</span>`).join('')}</div>${d.elements.some(id=>organisms.some(o=>o.id===id))?webGraph(d.edges,{
  active:d.elements,selected:d.selected,removed:d.shock?'grasshopper':'',action:'final-edge',graphId:'final'}):`<div class="empty-habitat">${specimenArt('plants')}<h3>나만의 생태계</h3>\
</div>`}</div>${feedback?`<div class="design-feedback" aria-live="polite">${feedback}</div>`:''}</section></div><div class="work-footer final-footer"><details class="food-help">\
<summary>시험 기록 · ${d.trials.length}회</summary><ol>${d.trials.map(t=>`<li>${htmlText(t)}</li>`).join('')}</ol></details><div class="run-controls">${d.tested&&result.success?(d.shock?btn(`${icon('trophy')} 복원 완료`,
  'final-finish','','button golden'):btn('메뚜기 없이 시험','final-shock','','button golden')):btn(`${icon('play')} ${d.shock?'수정안 시험':'생태계 시험'}`,'final-run','','button primary')}</div></div>`;
}

// P07 +1: pick one human activity and see which food links it may reach, with the clue and the relation behind it.
// Text only, no motion and no numbers: it marks links that may be affected, not how many animals remain.
function impactNote(d,ui) {
  const picked=causes.find(c=>c.id===d.impact),name=id=>organisms.find(o=>o.id===id).name;
  const pick=(c,on)=>ui.btn(`${on?ui.icon('check'):''}<span>${c.action[0]}</span>`,'cause-impact',c.id,`cause-token ${on?'selected':''}`,`aria-pressed="${on}"`);
  return `<details class="stage-note cause-plus"${picked?' open':''}><summary>+1 사람의 활동과 먹이 연결</summary><div><p>사람의 활동 하나를 골라 봐. 어떤 먹이 연결이 영향을 받을 수 있을까?</p>\
<div class="cause-plus-picks" role="group" aria-label="사람의 활동">${causes.map(c=>pick(c,c===picked)).join('')}</div>${picked?`<p><b>영향을 받을 수 있는 연결</b> <small>화살표: 먹히는 생물 → 먹는 생물</small></p>\
<ul class="cause-links">${foodEdges.filter(e=>e.split('>').includes(picked.web.organism)).map(e=>`<li>${e.split('>').map(name).join(' → ')}</li>`).join('')}</ul>\
<p><b>관찰한 근거</b> ${picked.clue}</p><p><b>관계로 본 근거</b> ${picked.web.reason}</p>\
<p>표시한 것은 영향을 받을 수 있는 연결이야. 생물의 수가 얼마나 달라지는지는 이 모형으로 알 수 없어. 다른 조건에 따라 달라져.</p>`:''}</div></details>`;
}

export function causeView(d,ui) {
  const {btn,icon,completedFooter}=ui,c=causes[d.row];
  if(d.solved.length===2)return `<div class="cause-findings">${causes.map(c=>`<article><h3>${icon('check')}${c.title}</h3><ol class="cause-finding-path">${[['사람의 행동',c.action[0]],['환경 변화',c.change[0]],['생물의 영향',
  c.impact[0]]].map(([label,text])=>`<li><small>${label}</small><b>${text}</b></li>`).join('')}</ol></article>`).join('')}${impactNote(d,ui)}</div>${completedFooter('p07',true,'원인 추적 마치기')}`;
  const keys=['action','change','impact'];
  // I5 (12-12): one slot at a time. Only the slot to fill now shows its name and its two cards; filled slots stay
  // in view, later ones stay closed. Once all three are filled (a wrong chain), every card comes back to swap any slot.
  const next=keys.find(k=>d.picks[k]===undefined);
  const tokens=keys.flatMap((key,i)=>c[key].map((t,j)=>({key,j,t,sort:(i*2+j*3)%7}))).filter(t=>!next||t.key===next).sort((a,b)=>a.sort-b.sort);
  return `<div class="cause-investigation"><div class="cause-banner ${c.id}">${clueArt(c.id)}<div><h3>${c.title}</h3><p>${c.clue}</p>\
<button type="button" class="button primary nr-start" data-action="p07-run">▶ 원인 추적 달리기</button></div></div><div class="cause-board">\
<div class="cause-token-tray${next?' one-slot':''}">${tokens.map(({key,j,t})=>btn(`${causeArt(t)}<span>${t}</span>`,'cause-pick',`${key}:${j}`,`cause-token ${d.picks[key]===j?'selected':''}`,
  `data-drag="cause" data-item="${key}:${j}" aria-pressed="${d.picks[key]===j}"`)).join('')}</div><div class="cause-drop-chain">${[['action','사람의 행동'],['change','환경 변화'],['impact','생물의 영향']].map(([key,label],
  i)=>`<section data-drop="cause" data-group="${key}">${d.picks[key]===undefined&&key!==next?`<div class="cause-slot locked"><small><span>${i+1}</span></small><b>${icon('lock')}</b>`
  :`<div class="cause-slot ${d.picks[key]!==undefined?'filled':'current'} ${d.recheck?.includes(key)?'recheck':''}"><small><span>${i+1}</span>${label}</small><b>${d.picks[key]===undefined?'—':c[key][d.picks[key]]}</b>`}\
</div></section>`).join(`<span class="chain-arrow">${icon('next')}</span>`)}</div></div></div>${completedFooter('p07',false,'원인 추적 마치기')}`;
}

export function strategyView(d,ui,reflect) {
  const {btn,choice,icon,tag,metrics,strategyCards,completedFooter}=ui,values=recovery(d.selected);
  if(!reflect)return `${strategyCards(d.selected)}<div class="work-footer">${btn(`${icon('play')} 작전 실행`,'strategy-run','','button primary',d.selected.length?'':'disabled')}</div>`;
  const previous=d.history.slice(0,-1).map(s=>{try{return JSON.parse(s);}catch{return [];}});
  // Reading the result comes first: which place still needs care? Only then the reason for the plan.
  const places=[['water','물 상태'],['habitat','서식처'],['forest','숲 상태']],needs=careNeeds(d.selected),read=needRight(d);
  const needChoices=[...places,['none','없어. 세 곳 모두 나아졌어.']];
  // Once read correctly, the first question folds to its answer so the reason question stays in view.
  // 2026-12-22: the bars themselves are pressed (words hidden until read); the dashed line is the care line.
  const needQuestion=read?`<div class="strategy-question answered"><h3>점선에 못 미친 막대는?</h3><p class="strategy-answer">${icon('check')} ${needChoices.find(([id])=>id===d.need)?.[1]||''}</p></div>`
    :`<div class="strategy-question"><h3>점선에 못 미친 막대를 눌러 봐.</h3><p class="strategy-line-note">점선 = 돌봄 기준선</p>${btn('모두 점선을 넘었어','strategy-need','none','button secondary strategy-none')}</div>`;
  // 2026-12-11: the first plan is read, then changed and run again; the reason is asked about the changed plan.
  const again=plansTried(d)<2,more=again||needs.length>0;
  const readBack=read?`<p class="strategy-read" role="status">${needs.length?`맞아. ${places.filter(([id])=>needs.includes(id)).map(([,t])=>t).join('·')} 막대가 아직 짧아.`:'맞아. 세 곳 모두 처음보다 나아졌어.'}</p>${more?'':`\
<div class="strategy-question"><h3>이 작전으로 먼저 해결하려 한 문제는?</h3><div class="choices" role="group" aria-label="먼저 해결하려 한 문제">${d.selected.map(id=>choice(strategies.find(s=>s.id===id).desc,'strategy-reason',id,
  d.reason===id)).join('')}</div></div>`}`:'';
  return `<div class="workspace-label">${tag('작전 결과')}</div><div class="strategy-evaluation">\
<section class="strategy-outcome">${metrics(values,undefined,read?{line:careLine}:{line:careLine,action:'strategy-need',value:i=>places[i][0]})}<div class="strategy-applied">${restorationBoard(d.selected)}</div>\
${previous.length?`<details class="stage-note strategy-comparisons"><summary>이전 작전 ${previous.length}개 비교</summary><div>${previous.map((ids,i)=>`<section>\
<b>작전 ${i+1}: ${ids.map(id=>strategies.find(s=>s.id===id)?.name).join(' · ')}</b>${metrics(recovery(ids))}</section>`).join('')}</div></details>`:''}${read?btn(`${icon('reset')} 작전 바꾸기`,'strategy-edit','',
  more?'button primary':'button secondary'):''}</section><section class="strategy-reflection">${needQuestion}${readBack}</section></div>${completedFooter('p09',readyToRecord('p09',d),'작전 기록하기')}`;
}
