import { roles, predictions, decomposerExplanation, organisms, causes, chainEdges, foodEdges } from './data.js';
import { reachable } from './engine.js';
import { specimenArt, riverArt, riverScenes, clueArt, causeArt } from './visuals.js';
import { torchSvg } from './torch.js';
import { again, readyToRecord, rolesTried, p06Step, p06Next, riverChanges, riverFound, riverRead, riverReading } from './progress.js';
import { orbEdges, orbState, orbEnded } from './orb.js';

// P04 (2026-12-24): no bars. The forest itself changes when a role is gone (grass gone or spreading, animals hungry, leaves
// piling up); the student holds the 「처음」 photo to see the start again and taps what changed. --k (0 → 1) is how far it went.
const tankNames={producer:'풀',consumer:'메뚜기·개구리',decomposer:'버섯'};
const tankSpots=['풀','동물','낙엽']; // roles[].place points here
const tankChange={producer:'먹이가 없어 배고파',consumer:'풀이 무성해졌어',decomposer:'낙엽이 쌓였어'};

export function experimentView(d, ui) {
  const {btn,choice,completedFooter}=ui;
  const role=roles.find(r=>r.id===d.removed);
  const live=d.ran,k=live?d.step/2:0;
  const phase=!d.ran?'prediction':d.step<2?'running':!d.restored?'restore':'reflection';
  const explained=d.restored&&d.answer===role.prediction,reading=d.ran&&d.step===2&&!explained;
  const guess=predictions.find(([id])=>id===d.prediction)?.[1]||'';
  const animals=`<span class="tank-pair">${specimenArt('grasshopper')}${specimenArt('frog')}</span>`;
  const spotArt=[specimenArt('plants'),animals,specimenArt('leaves')];
  const roleArt=r=>r.id==='consumer'?animals:specimenArt(r.id);
  // 2026-12-11: the role tried before stays in one short line, so the two experiments can be compared.
  const earlier=roles.filter(r=>r.id!==role.id&&(d.log||[]).some(x=>String(x).startsWith(r.id+':'))).map(r=>`<p class="experiment-earlier"><small>앞 실험</small> ${tankNames[r.id]} 없는 숲: ${tankChange[r.id]}</p>`).join('');
  const control=!d.ran?
    `<p class="experiment-ask"><b>${tankNames[role.id]}</b>(${role.name})가 사라지면 어떻게 될까?</p><div class="choices" role="group" aria-label="내 예상">${predictions.map(([id,t])=>choice(t,'prediction',id,d.prediction===id)).join('')}</div>`:
    d.step<2?
    `<p class="experiment-wait" role="status"><span class="experiment-spinner" aria-hidden="true"></span>시간이 흘러…</p>`:
    explained?
    `<div class="experiment-chain"><span class="gone">${roleArt(role)}<small>${tankNames[role.id]} 없음</small></span><b aria-hidden="true">→</b><span>${spotArt[role.place]}<small>${tankChange[role.id]}</small></span></div>\
<p class="experiment-result">${role.id==='decomposer'?decomposerExplanation:role.result}</p>\
<p class="experiment-verdict ${d.prediction===role.prediction?'match':'differ'}"><small>내 예상</small> ${guess||'고르지 않았어.'} <b>${d.prediction===role.prediction?'예상과 같았어!':'예상과 달랐어.'}</b></p>${earlier}\
${btn('다른 역할 실험','remove-role',roles[(roles.indexOf(role)+1)%3].id,rolesTried(d)<2&&!ui.done?'button primary':'text-button')}`:
    `<p class="experiment-ask"><b>${tankNames[role.id]}</b> 없는 숲이야. 무엇이 달라졌어? <b>숲에서 눌러 봐.</b></p>`;
  // Before the run the three living roles can be pulled out; at the end 풀·동물·낙엽 are the answers. 버섯 is only ever pulled.
  const items=[{role:roles[0],spot:0},{role:roles[1],spot:1},{role:roles[2]},{spot:2}];
  const mood=({role:r,spot})=>!live?'':r?.id===role.id?'removed':spot===role.place?`changed ${role.id==='producer'?'hungry':'more'}`:'';
  const being=i=>`${i.role?roleArt(i.role):spotArt[i.spot]}${live&&role.id==='producer'&&i.spot===1?`<span class="tank-thought" aria-hidden="true">${specimenArt('plants')}</span>`:''}\
<small>${i.spot===undefined?tankNames[i.role.id]:tankSpots[i.spot]}${!d.ran&&i.role?`<i>${i.role.name}</i>`:''}</small>`;
  const item=i=>!d.ran&&i.role?btn(being(i),'remove-role',i.role.id,`tank-being pullable ${d.removed===i.role.id?'pulled':''}`,
    `data-drag="pull" data-item="${i.role.id}" aria-pressed="${d.removed===i.role.id}" aria-label="${tankNames[i.role.id]}(${i.role.name}) 모형에서 빼기"`):
    reading&&i.spot!==undefined?btn(being(i),'experiment-read',`${role.id}:${i.spot}`,`tank-being tank-spot ${mood(i)}`,`aria-label="${tankSpots[i.spot]}이 달라졌어"`):
    `<span class="tank-being ${mood(i)}">${being(i)}</span>`;
  const forest='<img class="experiment-backdrop" src="./assets/learning-v2/forest-floor-lab-v3.webp" alt="" width="1280" height="720" aria-hidden="true">';
  return `<div class="experiment-layout" data-phase="${phase}"><section class="experiment-controls">${control}</section><section class="experiment-tank">\
<div class="tank-scene" data-removed="${live?role.id:''}" style="--k:${k};--k0:${live?Math.max(0,d.step-1)/2:0}">${forest}\
${live?`<img class="experiment-backdrop forest-after" src="./assets/learning-v3/lab-no-${role.id}.webp" alt="" width="1280" height="720" aria-hidden="true">`:''}\
${phase==='running'?`<span class="tank-night" aria-hidden="true"></span><span class="tank-sky" aria-hidden="true">${specimenArt('sun')}</span>`:''}\
${items.map(item).join('')}\
${live&&d.step===2?`<button type="button" class="first-photo" aria-label="누르고 있으면 처음 숲이 보여">${forest}<b>처음</b></button>`:''}\
${!explained?`<div class="pull-bin${d.ran?' holding':''}" ${d.ran?'':'data-drop="pull" data-group="bin"'} aria-hidden="true"><span>${specimenArt(role.id==='consumer'?'grasshopper':role.id)}</span>\
<b>${d.ran?'뺀 생물':'뺄 생물'}</b></div>`:''}</div>\
<details class="stage-note"><summary>모형 안내</summary><p>다른 조건을 같게 두고 같은 역할의 생물을 모두 빼 본 모형이야. 실제 변화의 크기와 걸리는 시간은 환경에 따라 달라.</p></details></section></div>${completedFooter('p04',
  // a save recorded before 12-11 with one role keeps its completed footer
  ui.done?d.step===2&&d.restored&&d.answer===role.prediction:readyToRecord('p04',d),'실험 기록하기')}`;
}

// P06 「양분 구슬」 (2026-12-24): the two webs are the whole screen. The orb, the missing organism and the hungry animals show what
// the text used to say; the strip below appears only when something is asked. Steps: progress.js p06Step.
const orbPlaces={A:{plants:[12,68],grasshopper:[37,30],frog:[63,68],snake:[88,30]},
  B:{plants:[10,50],grasshopper:[37,22],caterpillar:[37,76],frog:[64,22],sparrow:[64,76],snake:[90,50]}};
// The field is 5:4 beside the other web and 2:1 above it; arrows are drawn for both shapes. disc: % of the field's width.
const orbFields=[['wide',1.25,{A:20,B:16}],['flat',2,{A:15,B:12.5}]];
const orbTitles={A:'한 줄 먹이사슬',B:'여러 갈래 먹이그물'};
function orbBoard(web,d,step,btn) {
  const at=orbPlaces[web],ids=Object.keys(at),name=id=>organisms.find(o=>o.id===id).name;
  // While the next prediction and removal are asked everyone is back; the effects step looks at 메뚜기 again.
  const removed=step==='effects'?'grasshopper':['orb','why','done'].includes(step)?d.removed:'';
  const playing=step==='intro'?web==='A':step==='orb',st=orbState(removed);
  const ended=playing?orbEnded(removed,web):!!removed,reached=reachable(orbEdges[web],ids,removed);
  const cut=!!removed&&ended&&!reached.has('snake'),path=playing?st[web]:[],here=path.at(-1),live=playing&&!ended;
  const arrows=orbFields.map(([shape,ratio,disc])=>`<svg class="${shape}" viewBox="0 0 ${100*ratio} 100" aria-hidden="true">${orbEdges[web].map(e=>{const[a,b]=e.split('>'),r=disc[web]*ratio/2,
    [x1,y1]=[at[a][0]*ratio,at[a][1]],[x2,y2]=[at[b][0]*ratio,at[b][1]],len=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/len,uy=(y2-y1)/len,ex=x2-ux*(r+2.5),ey=y2-uy*(r+2.5);
    const off=a===removed||b===removed,lit=path.includes(a)&&path[path.indexOf(a)+1]===b;
    return `<g class="orb-arrow${off?' off':lit?' lit':live&&a===here?' next':''}"><path d="M${x1+ux*(r+2.5)} ${y1+uy*(r+2.5)}L${ex-ux*4} ${ey-uy*4}"/><path class="tip" d="M${ex} ${ey}L${ex-ux*6.5-uy*4.2} ${ey-uy*6.5+ux*4.2}L${ex-ux*6.5+uy*4.2} ${ey-uy*6.5-ux*4.2}Z"/></g>`;}).join('')}</svg>`).join('');
  const nodes=ids.map(id=>{const gone=id===removed,hungry=cut&&!gone&&!reached.has(id),fed=path.length>1&&path.includes(id)&&id!=='plants';
    // Leaving and growing hungry play once, on the render where they happen; later renders show the end state.
    const cls=`orb-node${gone?` gone${step==='orb'&&!st.hop?' now':''}`:''}${hungry?` hungry${playing&&st.hop===web?' now':''}`:''}${fed?' fed':''}${st.hop===web&&id===here&&fed?' bite':''}${ended&&!cut&&removed&&id==='snake'?' happy':''}`;
    const place=`style="left:${at[id][0]}%;top:${at[id][1]}%;--wait:${id==='snake'?1.3:.5}s"`;
    const inner=`<span>${specimenArt(id)}</span><b>${name(id)}</b>${hungry?`<i class="orb-bubble" aria-hidden="true">${specimenArt(id==='snake'?'frog':'grasshopper')}</i><em>배고파</em>`:''}`;
    if(step==='remove'&&id===p06Next(d))return btn(inner,'compare-remove',id,cls+' call',`${place} aria-label="${name(id)} 멀리 보내기"`);
    if(live)return btn(inner,'orb-move',`${web}:${id}`,cls,`${place} data-drop="orb" data-group="${web}:${id}" aria-label="${web} 구슬을 ${name(id)}에게"`);
    return `<div class="${cls}" ${place}>${inner}</div>`;}).join('');
  const from=st.hop===web?(cut?here:path.at(-2)||here):here,to=cut?removed:here;
  const orb=playing?`<span class="orb${cut?' lost':''}${ended&&!cut?' home':''}" ${live?`data-drag="orb" data-item="${web}"`:''} style="--x:${at[to][0]}%;--y:${at[to][1]}%;--x0:${at[from][0]}%;--y0:${at[from][1]}%" aria-hidden="true"></span>`:'';
  return `<section class="orb-board${step==='intro'&&!playing?' resting':''}${playing&&st.hop===web?' now':''}" data-web="${web}" aria-label="${web} ${orbTitles[web]}"><h3><span>${web}</span>${orbTitles[web]}${removed&&ended?`<em class="${cut?'cut':'open'}">${cut?'✕ 끊겼어':'✓ 이어졌어'}</em>`:''}</h3>\
<div class="orb-field">${arrows}${nodes}${orb}</div></section>`;
}
// Two picture answers: which 뱀 goes hungry. The verdict comes back after the orb has been carried.
const snakePick=webs=>`<span class="snake-pick">${webs.map(w=>`<span><i>${w}</i>${specimenArt('snake')}</span>`).join('')}</span>${webs.length===1?'A의 뱀만':'A와 B의 뱀 둘 다'}`;
const orbVerdict=(d,id)=>d.predict?.[id]?`<p class="orb-verdict ${d.predict[id]==='A'?'match':'differ'}" role="status">${d.predict[id]==='A'?'예상대로 A의 뱀만 배고파졌어!':'예상과 달랐어. B의 뱀은 괜찮았어!'}</p>`:'';
const effectNames={direct:'직접 영향',indirect:'간접 영향'},effectPicks={direct:'바로',indirect:'거쳐서'};
function effectStrip(d,choice) {
  const got=d.effects||{};
  const link='<b class="effect-arrow" aria-hidden="true">→</b>';
  return `<div class="effect-line"><div class="effect-one gone"><span>${specimenArt('grasshopper')}</span><b>메뚜기 없음</b></div>${[['frog','개구리'],['snake','뱀']].map(([id,name])=>`${link}\
<div class="effect-one${got[id]?' done':''}" role="group" aria-label="${name}가 받는 영향"><span>${specimenArt(id)}</span>${got[id]?`<b>${effectNames[got[id]]}</b>`:Object.entries(effectPicks).map(([key,text])=>choice(text,'compare-effect',`${id}:${key}`)).join('')}</div>`).join('')}</div>`;
}
export function compareView(d,ui) {
  const {btn,choice,completedFooter}=ui,step=p06Step(d),next=p06Next(d);
  const ask=step==='predict'?`${next==='frog'?orbVerdict(d,'grasshopper'):''}<div class="choices orb-guess" role="group" aria-label="내 예상">${[['A',['A']],['both',['A','B']]].map(([id,webs])=>choice(snakePick(webs),'compare-predict',`${next}:${id}`)).join('')}</div>`:
    step==='effects'?effectStrip(d,choice):
    step==='why'?`${orbVerdict(d,'frog')}<div class="choices" role="group" aria-label="B의 뱀이 괜찮은 까닭">${choice('다른 먹이 길이 있어서','compare-answer','paths')}${choice('B에서는 아무도 안 사라져서','compare-answer','kept')}${choice('생물이 많으면 항상 안전해서','compare-answer','always')}</div>`:'';
  return `<div class="orb-boards" data-step="${step}">${['A','B'].map(web=>orbBoard(web,d,step,btn)).join('')}</div>\
<div class="orb-strip">${ask?`<div class="orb-ask">${ask}</div>`:''}${completedFooter('p06',d.answer==='paths','비교 기록하기')}<details class="stage-note"><summary>비교 모형 안내</summary>\
<p>먹이 길만 견주는 모형이야. 실제 생태계에는 물·기후·서식처 같은 조건도 영향을 줘.</p></details></div>`;
}

// P08 (2026-12-25): the picture stays still until the student pushes the handle. At the end the student taps what changed; each
// find keeps its 처음 → 지금 pictures, so the two rivers end up side by side. No text answers.
const riverNames={neglect:'대책 없이 지낸 물가',protect:'오염원 줄이기 + 서식처 보호'},riverShort={neglect:'대책 없이',protect:'대책 세우고'};
// A 16:11 window on the spot: a quarter of the picture's width, half of that for something as small as the bird.
const crop=(scene,s)=>{const w=s.r<.05?.13:.26,at=(v,size)=>Math.max(0,Math.min(100,(v-size/2)/(1-size)*100));return `<i style="background:url('${riverScenes[scene]}') ${at(s.x,w)}% ${at(s.y,w*11/9)}%/${100/w}% auto"></i>`;};
function timeFinds(d) {
  return `<div class="time-finds">${Object.keys(riverNames).map(p=>{const kept=riverFound(p),got=kept.length||d.answer!=='evidence'?kept:riverChanges(p);
    return `<section class="${d.policy===p?'now':''}" aria-label="${riverNames[p]}에서 달라진 곳"><h3>${riverShort[p]}</h3><div>${[0,1].map(i=>got[i]?`<p class="time-find">${crop('before',got[i])}<b aria-hidden="true">→</b>${crop(p,got[i])}<span>${got[i].text}</span></p>`:'<p class="time-find empty" aria-label="아직 못 찾은 곳">?</p>').join('')}</div></section>`;}).join('')}</div>`;
}
// 2026-12-24: before on the left, after on the right. d.position is still how much of 「변화 후」 shows (0-100), so saves keep
// their meaning; the boundary is drawn at 100-position. Nothing pushed yet: the picture starts as 「변화 전」.
export function timeView(d,ui) {
  const {btn,completedFooter}=ui,position=d.seen.length?d.position:0,reading=riverReading(d);
  const policy=id=>btn(`<span class="time-policy-art">${id==='neglect'?'<img class="specimen-art" src="./assets/web/hourglass.webp" alt="" width="240" height="240" draggable="false">':specimenArt('sapling')}</span><span><b>${riverNames[id]}</b>${riverRead(d,id)?'<small>✓ 찾았어</small>':''}</span>`,'time-policy',id,
  `time-policy-card ${d.policy===id?'selected':''} ${riverRead(d,id)?'seen':''}`,`aria-pressed="${d.policy===id}"`);
  const pin=s=>`<span class="time-pin" style="--x:${s.x*100}%;top:${s.y*100}%">✓ ${s.text}</span>`;
  // The spots have no names on them: a finger finds them by place, the keyboard by order.
  const spots=reading?`<div class="time-spots" data-action="time-read">${riverChanges(d.policy).filter(s=>!riverFound(d.policy).includes(s)).map((s,i)=>`<button type="button" class="time-spot" data-action="time-read" data-value="${s.id}" style="left:${s.x*100}%;top:${s.y*100}%" aria-label="사진 속 자리 ${i+1}"></button>`).join('')}</div>`:'';
  return `<div class="time-tools">${policy('neglect')}${policy('protect')}</div><section class="time-visual" aria-label="같은 물가의 전후 비교"><div class="time-scene-captions"><b>변화 전</b>\
<b>변화 후</b></div><div class="time-scene scene${position>=95?' whole':''}"${reading?' data-reading':''}>${riverArt('before')}<div class="changed-scene ${d.policy}" style="clip-path:inset(0 0 0 ${100-position}%)">${riverArt(d.policy)}</div>\
<div class="time-spots" aria-hidden="true">${riverFound(d.policy).map(pin).join('')}</div>${spots}\
${reading?`<button type="button" class="first-photo" aria-label="누르고 있으면 처음 물가가 보여">${riverArt('before')}<b>처음</b></button>`:`<div class="comparison-handle" style="--handle-position:${100-position}%" aria-hidden="true"><span>↔</span></div>`}</div><label class="sr-only" for="time-range">전후 비교</label><div class="time-scrub-controls">\
<input id="time-range" dir="rtl" aria-label="변화 후 장면 넓히기" type="range" min="0" max="100" value="${position}"${reading?' disabled':''}></div><div class="time-observation sr-only"><b>배수구의 물 · 그루터기의 풀</b><span>확인한 장면 ${d.seen.length}/4</span></div>\
</section><div class="time-reflection">${timeFinds(d)}<details class="stage-note"><summary>그림 안내</summary><p>변화의 방향을 보여 주는 그림이야. 실제 회복 시간을 뜻하지 않아.</p></details>${completedFooter('p08',d.answer==='evidence','시간 변화 기록하기')}</div>`;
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
  return `<div class="cause-investigation"><div class="cause-banner ${c.id}">${clueArt(c.id)}${again('p07').length?btn(`<b>${icon('search')} 단서 다시 보기</b>`,'cause-look','','cause-look',`aria-label="단서 다시 보기: ${c.clue}"`):''}<div><h3>${c.title}</h3><p>${c.clue}</p>\
<button type="button" class="torch-start" data-action="p07-torch">${torchSvg}<b>손전등으로 찾기</b></button></div></div><div class="cause-board">\
<div class="cause-token-tray${next?' one-slot':''}">${tokens.map(({key,j,t})=>btn(`${causeArt(t)}<span>${t}</span>`,'cause-pick',`${key}:${j}`,`cause-token ${d.picks[key]===j?'selected':''}`,
  `data-drag="cause" data-item="${key}:${j}" aria-pressed="${d.picks[key]===j}"`)).join('')}</div><div class="cause-drop-chain">${[['action','사람의 행동'],['change','환경 변화'],['impact','생물의 영향']].map(([key,label],
  i)=>`<section data-drop="cause" data-group="${key}">${d.picks[key]===undefined&&key!==next?`<div class="cause-slot locked"><small><span>${i+1}</span></small><b>${icon('lock')}</b>`
  :`<div class="cause-slot ${d.picks[key]!==undefined?'filled':'current'} ${d.recheck?.includes(key)?'recheck':''}"><small><span>${i+1}</span>${label}</small><b>${d.picks[key]===undefined?'—':c[key][d.picks[key]]}</b>`}\
</div></section>`).join(`<span class="chain-arrow">${icon('next')}</span>`)}</div></div></div>${completedFooter('p07',false,'원인 추적 마치기')}`;
}
