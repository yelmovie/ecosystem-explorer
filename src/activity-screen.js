import { activities, chapters, observations, specimens, seawaterFeedback, roleTransfer, roles, roleCards, organisms, foodEdges, strategies, practiceActions, stagePredictions } from './data.js';
import { evidenceCount, recovery, reachable, strategyCost } from './engine.js';
import { experimentView, finalView, causeView, compareView, timeView, strategyView } from './experiences.js';
import { renderMetrics as metrics } from './metrics.js';
import { activityGuidance, activityHint, learningNotes } from './learning.js';
import { emphasizeConcept } from './concept-focus.js';
import { nextUnplaced, readyToRecord, activityProgress } from './progress.js';
import { specimenArt, riverArt, setArtStage } from './visuals.js';
import { replaying, canReplay } from './achievement.js';

export { mountConceptRecall } from './concept-recall.js';
export { emphasizeConcept } from './concept-focus.js';
export { timeReflection } from './experiences.js';
export { mountInteractions } from './interactions.js';
export { concepts, foodEvidence, learningNotes, retryNotes, proofNotes } from './learning.js';
export { mountNutrientRun, mountLaneRun, sortRun, causeRun } from './nutrient-run.js';
export { playbackStep, playbackDelay } from './playback.js';
export { readyToRecord, nextUnplaced, nextConnection, importFoodWeb, reads, p06Unread, p06Effects, effectAnswers } from './progress.js';
export { playFeedback } from './feedback.js';
export { specimenArt } from './visuals.js';

const ro = word => { const text=word.replace(/[^가-힣]+$/,''), code=text.charCodeAt(text.length-1)-0xAC00, last=code%28; return !(code>=0)||last===0||last===8?'로':'으로'; };
const stageTitles = {
  p01: '물가 관찰', p02: '생물과 환경', p03: '생물의 역할', p04: '생태계 모형 실험',
  p05: '먹이그물 잇기', p06: '먹이 길 비교', p07: '변화의 원인', p08: '물가의 전후', p09: '복원 작전',
};
const finalTitles = { report: '최종 보고', design: '생태계 설계', ending: '탐험 마무리', certificate: '인증서' };

export function createActivityView(context) {
  const { btn, choice, icon, tag, moa, esc, missionEntry } = context;
  function teacherSkip(a) {
    const { state } = context;
    if(!state.unlocked)return '';
    const next=activities[activities.indexOf(a)+1];
    return btn(`${icon('next')}<span>${next?next.id.toUpperCase():'지도'}</span>`,'go',next?next.id:'map','teacher-skip',`aria-label="${next?`다음 스테이지 ${next.title}${ro(next.title)} 바로 가기`:'탐험 지도로 가기'}"`);
  }
  function guidanceContext() {
    const { state, route } = context;
    return {
      completed:state.completed.includes(route)&&!replaying(state,route),selectedSpecimen:context.selectedSpecimen,selectedRole:context.selectedRole,strategyReflect:context.strategyReflect,designTab:context.designTab
    };
  }
  // L1 (2026-12-05): before an activity starts, the student picks a prediction (p04 and p06 ask their own inside).
  // The teacher preview skips it; a finished activity or a try-again keeps the first prediction.
  function predicting(id) {
    const { state } = context;
    if(!stagePredictions[id]||context.studentState||state.predictions?.[id]||state.completed.includes(id))return false;
    return id!=='p10'||(state.drafts.p10.phase==='design'&&!state.drafts.p10.tested&&!state.drafts.p10.trials.length);
  }
  function predictionCard(id) {
    const item=stagePredictions[id];
    return `<div class="stage-predict"><img class="stage-predict-moa" src="./assets/web/moa-pose-think.webp" alt="" width="480" height="480" decoding="async" draggable="false"><p class="stage-predict-ask">${esc(item.ask)}</p><div class="choices" role="group" aria-label="내 예상">\
${item.options.map(([key,text])=>choice(esc(text),'stage-predict',key)).join('')}</div></div>`;
  }
  function predictionReview(id) {
    const item=stagePredictions[id], pick=context.state.predictions?.[id], mine=item?.options.find(([key])=>key===pick)?.[1];
    if(!mine)return '';
    // One short line: a matching guess says so; a different one says what the student guessed, then what happened.
    const same=pick===item.fit;
    return `<p class="stage-predict-review"><b class="${same?'match':'differ'}">${same?'예상과 같았어!':'예상과 달랐어.'}</b>\
${same?'':`<span>내 예상은 「${esc(mine.replace(/\.$/,''))}」</span>`}<span>${esc(item.result)}</span></p>`;
  }
  function currentGuidance() {
    const { state, route } = context;
    if(predicting(route))return { text:'떠오르는 생각대로 하나 골라 봐. 해 본 뒤에 견줘 볼 거야.', selector:'[data-action="stage-predict"]', group:true };
    return activityGuidance(route,state.drafts[route],guidanceContext());
  }
  function currentHint(level) {
    const { state, route } = context;
    if(predicting(route))return ['정답을 맞히는 단계가 아니야. 앞에서 보고 들은 것을 떠올려 봐.','그래도 모르겠으면 끌리는 보기를 골라도 돼.','어느 보기를 골라도 다음으로 넘어가. 틀려도 괜찮아.'][Math.min(level,2)];
    return activityHint(route,state.drafts[route],guidanceContext(),level);
  }
  function helper(a) {
    const cue=currentGuidance().text;
    const title = a.id === 'p10' ? finalTitles[context.state.drafts.p10.phase] : stageTitles[a.id];
    // Where am I: steps done out of all steps of this activity (full once it is finished, unless it is being tried again).
    const [steps, all] = activityProgress(a.id, context.state.drafts[a.id]);
    const done = context.state.completed.includes(a.id) && !replaying(context.state, a.id) && a.id !== 'p10' ? all : Math.min(steps, all);
    return `<header class="mission-guide"><div class="activity-heading"><h1>${title}</h1><span class="step-chip"><span class="sr-only">진행 </span>${done}/${all}</span></div><div class="next-cue" id="next-cue" aria-live="polite"><span>${emphasizeConcept(cue,learningNotes[a.id].terms)}</span>\
</div><div class="guide-tools">${btn('<img src="./assets/web/doto-cat-v4.webp" alt=""><span>힌트</span>','hint','','button companion-button',
    `aria-expanded="${context.hintOpen}" aria-controls="companion-hint" aria-label="도토의 힌트"`)}</div></header>`;
  }
  function completedFooter(id, eligible, label='기록하기') {
    const { state } = context;
    if(!state.completed.includes(id)||replaying(state,id))return eligible?`<div class="work-footer">${btn(label,'complete',id,'button primary')}</div>`:'';
    const index=activities.findIndex(a=>a.id===id), next=index%2===1?null:activities[index+1];
    const replay = id === 'p04' && !eligible;
    return `<div class="work-footer activity-complete">${replay?'':`<img class="completion-moa" src="./assets/web/moa-pose-cheer.webp" alt="" width="480" height="480" decoding="async" draggable="false"><div class="completion-copy" role="status"><b>${icon('check')}<span>${emphasizeConcept(learningNotes[id].success,learningNotes[id].terms)}</span></b>${predictionReview(id)}</div>`}\
<div class="completion-actions">${canReplay(state,id)?btn('다시 도전','replay-start',id,'button subtle','aria-label="다시 도전: 도움을 덜 받고 한 번 더 해 보기"'):''}${btn(`${icon('play')} 개념 보기`,'concept',id,'button \
subtle')}${btn(`${next?'다음 탐험':'지도에서 변화 보기'}${icon('next')}`,'completion-next',next?.id||'map',replay?'button subtle':'button primary',
    `aria-label="다음 탐험: ${next?.title||'탐험 지도'}"`)}</div></div>`;
  }
  function stageTransport(a){
    const { state } = context;
    // Auto-play is a teacher demonstration tool; students only see the activity itself.
    const canPlay=!!context.studentState&&['p01','p04','p06','p08','p09','p10'].includes(a.id)&&!(a.id==='p10'&&state.drafts.p10.phase!=='design');
    const controls=canPlay?`<div class="playback-controls">${btn(`${icon(context.playback.running?'pause':'play')}<span>${context.playback.running?'직접 해보기':'자동재생'}</span>`,'playback-toggle','','button playback-toggle',
    `aria-pressed="${context.playback.running}"`)}<div class="playback-speeds" role="group" aria-label="재생 속도">${[.5,1,2].map(speed=>btn(`${speed}배`,'playback-speed',speed,
    `button ${context.playback.speed===speed?'selected':''}`,`aria-pressed="${context.playback.speed===speed}"`)).join('')}</div><span class="playback-status" role="status">${context.playback.message}</span></div>`:'';
    if(!controls&&!context.studentState)return '';
    return `<div class="stage-transport">${controls}${context.studentState?`<div class="stage-teacher"><span>교사 시연</span>${btn('학생 탐험으로','preview-exit','','button')}${teacherSkip(a)}</div>`:''}</div>`;
  }

  function renderObservation() {
    const { state } = context;
    const d=state.drafts.p01,o=observations.find(o=>o.id===d.current);
    const found=o&&d.found.includes(o.id);
    return `<div class="observation-layout${o?' is-inspecting':''}"><div class="scene observe-scene"><div class="observe-lens" data-drag="lens" data-item="lens" aria-hidden="true"><span></span></div>${observations.map(o=>
    btn(`<span class="observation-target">${specimenArt(o.id)}</span>${d.found.includes(o.id)?icon('check'):`<span class="observation-pin" aria-hidden="true">${icon('search')}</span>`}<b>${o.name}</b>`,'observe',o.id,`hotspot ${d.found.includes(o.id)?'found':''}`,
    `data-drop="lens" data-group="${o.id}" style="--px:${o.x/100};--py:${o.y/100}" aria-label="${o.name} 관찰" aria-pressed="${d.current===o.id}"`)).join('')}</div><aside class="observation-note">${o?`<figure class="observation-look">\
<img src="./assets/learning-v3/${o.look}.webp" alt="돋보기로 크게 본 ${o.name}" width="640" height="640" decoding="async" draggable="false"><figcaption>돋보기로 본 모습</figcaption></figure><h3>${o.name}</h3>\
<p>${o.text}</p>${found?`<p class="observation-proof">${icon('check')}<span>${o.proof}</span></p>`:o.choices.map((text,i)=>choice(text,'observe-answer',i)).join('')}`:''}<div class="observation-progress" role="status" aria-label="발견한 곳 ${d.found.length}/${observations.length}">
<span>${icon('book')} 발견 <b>${d.found.length}/${observations.length}</b></span><div aria-hidden="true">${observations.map(v=>`<span class="${d.found.includes(v.id)?'found':''}">${d.found.includes(v.id)?icon('check'):''}</span>`).join('')}</div>
</div></aside></div>${completedFooter('p01',d.found.length===observations.length,'관찰 마치기')}`;
  }
  function renderClassify() {
    const { state } = context;
    const d=state.drafts.p02;
    if(!context.selectedSpecimen)context.selectedSpecimen=nextUnplaced(specimens,d.groups);
    const card=s=>btn(`<span>${specimenArt(s.id)}</span><b>${s.name}</b>`,'specimen-pick',s.id,`drag-card ${context.selectedSpecimen===s.id?'selected':''}`,`data-drag="classify" data-item="${s.id}" aria-pressed="${context.selectedSpecimen===s.id}" aria-label="${s.name} 카드 선택"`);
    const runLeft=specimens.some(s=>!d.groups[s.id])||!d.transfer;
    return `${runLeft?`<div class="run-call sort-run-call"><p>찾은 것을 들고 달리며 <b>생물 문</b>과 <b>비생물 문</b>으로 나눠 봐. 카드를 끌어 넣어도 돼.</p>\
<button type="button" class="button primary nr-start" data-action="p02-run">▶ 분류 달리기</button></div>`:''}<div class="specimen-tray" aria-label="분류할 카드">${specimens.filter(s=>!d.groups[s.id]).map(card).join('')||''}</div><div class="sort-zones">${[['living','생물','스스로 자라고 살아가.'],['nonliving','비생물',
    '생물이 살아갈 환경이야.']].map(([id,name,desc])=>`<section class="sort-zone" data-drop="classify" data-group="${id}" aria-label="${name} 조사 상자">${btn(`<b>${name}</b><span>${desc}</span>`,'specimen-place',id,'zone-label',
    `aria-label="선택한 카드를 ${name} 상자에 놓기"`)}<div class="placed-cards">${specimens.filter(s=>d.groups[s.id]===id).map(card).join('')}</div></section>`).join('')}</div>\
${specimens.every(s=>d.groups[s.id]===s.type)?`<div class="transfer"><span class="transfer-drag" data-drag="classify" data-item="seawater" title="위 상자로 끌어 넣어도 돼"><img class="transfer-art" src="./assets/learning-v3/seawater.webp" alt="바닷가에서 유리병에 담은 바닷물" width="640" height="640" \
decoding="async" draggable="false"></span>\
<div><p>바다의 <b>바닷물 자체</b>도 같은 기준으로 나눠 볼까?</p>${d.transfer==='nonliving'?`<p class="transfer-feedback" role="status">${seawaterFeedback.success}</p>`:''}</div>${choice('생물','transfer','living',false)}${choice('비생물','transfer','nonliving',d.transfer==='nonliving')}</div>`:''}${completedFooter('p02',
    specimens.every(s=>d.groups[s.id])&&!!d.transfer,'분류 확인하기')}`;
  }
  function renderRoles() {
    const { state } = context;
    const d=state.drafts.p03;
    if(!context.selectedRole)context.selectedRole=nextUnplaced(roleCards,d.roles);
    // 2026-12-11: boxes say how each gets food; the role names show once every card is in place (observe first, name last).
    // 2026-12-16: six cards (roleCards), two for each way. The tray shows big pictures; the picked card's note is read below it.
    const solved=roleCards.every(c=>d.roles[c.id]===c.role),ways={producer:'스스로 양분을 만들어',consumer:'다른 생물을 먹어',decomposer:'죽은 생물을 분해해'};
    const card=c=>btn(`<span>${specimenArt(c.art)}</span><div><b>${c.name}</b><small>${c.clue}</small>\
</div>${solved&&d.roles[c.id]?`<i class="stamp-mark" aria-hidden="true">${roles.find(v=>v.id===d.roles[c.id]).name}</i>`:''}`,'role-pick',c.id,
    `role-token ${context.selectedRole===c.id?'selected':''} ${d.roles[c.id]?'stamped':''}`,`data-drag="role" data-item="${c.id}" ${d.roles[c.id]?'':`data-drop="stamp" data-group="${c.id}"`} aria-pressed="${context.selectedRole===c.id}"`);
    const picked=roleCards.find(c=>c.id===context.selectedRole&&!d.roles[c.id]);
    return `<div class="role-tray">${roleCards.filter(c=>!d.roles[c.id]).map(card).join('')||''}</div>\
${picked?`<p class="role-note" role="status"><b>${picked.name}</b><span>${picked.clue}</span></p>`:''}\
<div class="role-zones">${roles.map(r=>`<section class="role-zone" data-drop="role" data-group="${r.id}">${btn(solved?`<b>${r.name}</b><small>${ways[r.id]}.</small>`:`<b>${ways[r.id]}</b>`,'role-place',r.id,'zone-label role-stamp',
    `data-drag="stamp" data-item="${r.id}" aria-label="선택한 카드를 「${ways[r.id]}」 칸에 놓기"`)}<div class="placed-roles">${roleCards.filter(c=>d.roles[c.id]===r.id).map(card).join('')}</div></section>`).join('')}</div>\
${solved?`<div class="transfer role-transfer"><span class="transfer-drag" data-drag="role" data-item="mold" title="위 역할 칸으로 끌어 넣어도 돼"><img class="transfer-art" src="./assets/learning-v3/moldy-bread.webp" alt="곰팡이가 핀 오래된 빵" width="640" height="640" \
decoding="async" draggable="false"></span>\
<div><p><b>처음 보는 곳</b> ${roleTransfer.text} 곰팡이는 어떤 역할일까?</p>${d.transfer?`<p class="transfer-feedback" role="status">${roleTransfer.success}</p>`:''}</div>\
${roles.map(r=>choice(r.name,'role-transfer',r.id,d.transfer===r.id)).join('')}</div>`:''}${completedFooter('p03',solved&&!!d.transfer,'역할 확인하기')}`;
  }
  function renderExperiment(){const { state } = context;return experimentView(state.drafts.p04,{btn,choice,icon,tag,metrics,completedFooter,done:state.completed.includes('p04')&&!replaying(state,'p04')});}

  const upright={plants:[50,86],grasshopper:[22,61],caterpillar:[78,61],frog:[22,35],sparrow:[78,35],snake:[50,12]};
  function webGraph(edges, { active = organisms.map(o=>o.id), selected = '', removed = '', action = 'edge', small = false, graphId = 'web', tap = [], tapAction = '' }={}) {
    const { state } = context;
    const reached=removed?reachable(edges,active,removed):new Set(active);
    // 2026-12-21: the two p06 panels are tall on a tablet, so they also get an upright web (food at the bottom, snake on top)
    // that CSS shows in the shell layout; the wide one stays for short, wide panels. Nodes carry both places.
    const lines=(pts,id,cls)=>`<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="web-lines${cls}" aria-hidden="true"><defs>\
<marker id="arrow-${id}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 6 3 0 6Z" fill="#438d75"/></marker></defs>${edges.map(e=>{const[a,b]=e.split('>'),
    p=pts[a],q=pts[b];if(!p||!q||!active.includes(a)||!active.includes(b))return '';const off=a===removed||b===removed||!reached.has(a), dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
    return `<line x1="${p.x+dx/len*7}" y1="${p.y+dy/len*7}" x2="${q.x-dx/len*8}" y2="${q.y-dy/len*8}" class="${off?'broken':'flow-line'}" marker-end="url(#arrow-${id})"/>${!off&&!state.reduced&&
    !matchMedia('(prefers-reduced-motion: reduce)').matches?`<circle r="1" class="energy-dot"><animateMotion dur="2.8s" repeatCount="indefinite" path="M${p.x+dx/len*7},${p.y+dy/len*7} L${q.x-dx/len*8},${q.y-dy/len*8}"/>\
</circle>`:''}`;}).join('')}</svg>`;
    const wide=Object.fromEntries(organisms.map(o=>[o.id,o]));
    const tall=Object.fromEntries(Object.entries(upright).map(([id,[x,y]])=>[id,{x,y}]));
    const place=o=>small?`left:${o.x}%;top:${o.y}%;--tx:${tall[o.id].x}%;--ty:${tall[o.id].y}%`:`left:${o.x}%;top:${o.y}%`;
    return `<div class="food-web ${small?'small-web':''}">${lines(wide,graphId,small?' wide':'')}${small?lines(tall,graphId+'-tall',' tall'):''}${organisms.filter(o=>active.includes(o.id)).map(o=>action?btn(`<span>${specimenArt(o.id)}</span><b>${o.name}</b>`,action,o.id,
    `web-node ${selected===o.id?'selected':''} ${removed===o.id?'removed':''}`,
    `style="${place(o)}" aria-pressed="${selected===o.id}" aria-label="${o.name} 연결"`):tap.includes(o.id)?btn(`<span>${specimenArt(o.id)}</span><b>${o.name}</b>`,tapAction,removed===o.id?'':o.id,
    `web-node static tappable ${removed===o.id?'removed':''}`,
    `style="${place(o)}" aria-pressed="${removed===o.id}" aria-label="${o.name} ${removed===o.id?'되돌리기':'빼기'}"`):`<div class="web-node static ${removed===o.id?'removed':removed?(reached.has(o.id)?'reachable':'disconnected'):''}" style="${place(o)}">\
<span>${specimenArt(o.id)}</span><b>${o.name}</b></div>`).join('')}</div>`;
  }
  function renderWeb() {
    const { state } = context;
    const d=state.drafts.p05;
    // 2026-12-22: what an arrow means, shown once with a pair that is not on the board (so no answer is given away).
    // It leaves with the first arrow the student draws.
    const example=d.edges.length?'':`<span class="arrow-example" role="note"><b>예시</b>${specimenArt('dragonfly')}<svg viewBox="0 0 44 14" aria-hidden="true"><path d="M3 7H30" stroke="#3e815c" stroke-width="3" stroke-linecap="round"/><path d="M29 1 42 7 29 13Z" fill="#438d75"/></svg>${specimenArt('frog')}\
<span>화살표는 <b>먹는 쪽</b>을 가리켜. 개구리가 잠자리를 먹어.</span></span>`;
    return `<div class="workspace-label"><b>연결 ${d.edges.length}/${foodEdges.length}</b>${btn(`${icon('book')} 먹이 수첩`,'food-guide','','button subtle')}${example}</div><div class="web-layout"><section>${webGraph(d.edges,{
    selected:d.selected})}<div class="web-toolbar">${btn(`${icon('reset')} 마지막 선 지우기`,'undo-edge','','button',d.edges.length?'':'disabled')}<span class="link-ways">끌거나, 두 생물을 차례로 눌러 이어 봐.</span></div></section></div>${completedFooter('p05',
    foodEdges.every(e=>d.edges.includes(e)),'먹이그물 기록하기')}`;
  }
  function renderCompare(){return compareView(context.state.drafts.p06,{btn,choice,icon,tag,webGraph,completedFooter});}

  function renderCauses(){return causeView(context.state.drafts.p07,{btn,icon,tag,completedFooter});}

  function renderTime(){return timeView(context.state.drafts.p08,{btn,choice,icon,tag,completedFooter});}

  function strategyCards(ids, action='strategy') {
    const coins=action==='strategy'?Math.max(0,Math.floor((6-strategyCost(ids))/2)):0;
    return `${action==='strategy'?`<div class="coin-tray" aria-hidden="true"><b>자원 동전</b>${Array.from({length:coins},()=>'<span class="point-coin" data-drag="coin" data-item="coin">2</span>').join('')}${Array.from({
    length:3-coins},()=>'<span class="point-coin spent">2</span>').join('')}</div>`:''}<div class="strategy-grid">${strategies.map(s=>btn(`<span class="strategy-art">${specimenArt(s.id)}</span>\
<span class="strategy-content"><b>${s.name}</b><small>${s.desc}</small></span><span class="cost">${ids.includes(s.id)?icon('check'):'2'}<small>${ids.includes(s.id)?'선택':'포인트'}</small></span>`,action,s.id,
    `strategy-card ${ids.includes(s.id)?'selected':''}`,`aria-pressed="${ids.includes(s.id)}" ${action==='strategy'&&!ids.includes(s.id)?`data-drop="coin" data-group="${s.id}"`:''}`)).join('')}</div>`;
  }
  function renderStrategy(){return strategyView(context.state.drafts.p09,{btn,choice,icon,tag,metrics,strategyCards,completedFooter},context.strategyReflect);}

  function reportPage(){
    const { state } = context;
    const records=['p02','p04','p06','p08','p09'];
    return `<div class="report-grid">${chapters.map((c,i)=>`<article class="report-record ${state.completed.includes(records[i])?'':'missing'}">${state.completed.includes(records[i])?`<img class="report-thumb" src="./assets/reward-cards/thumb-${i+1}-${i}.webp" alt="" width="96" height="144" decoding="async">`:`<span class="stamp">${icon(c.icon)}</span>`}<div><h3>${c.evidence}</h3>\
<p>${state.completed.includes(records[i])?c.summary:'아직 조사하지 않은 기록이야.'}</p></div></article>`).join('')}</div><div class="work-footer">${btn(`${icon('book')} 내 조사 기록`,'report-details','',
    'button')}${btn(`설계 시작${icon('next')}`,'final-start','','button primary')}</div>`;
  }
  function finalDesign(){const { state } = context;return finalView(state.drafts.p10,{btn,choice,icon,tag,webGraph,savedWeb:state.completed.includes('p05')&&readyToRecord('p05',state.drafts.p05)},context.designTab);}

  // 완료 날짜가 없는 옛 기록은 인증서를 여는 날로 보여 준다(형식 2026. 11. 22.).
  const certificateDate=(t=new Date())=>`${t.getFullYear()}. ${t.getMonth()+1}. ${t.getDate()}.`;
  function endingPage(certificate=false) {
    const { state } = context;
    const d=state.drafts.p10,vals=recovery(d.strategies),collected=evidenceCount(state);
    if(certificate){
      // 2026-11-22 인증서 디자인: A4 가로 종이 한 장(테두리 그림 + 화면 글자).
      // 받는 사람 줄은 밑줄 빈칸: 인쇄하거나 PNG로 저장한 뒤 손으로 적는다(화면 입력 없음).
      const out=(k,cls='')=>`<b class="cert-blank ${cls}" data-cert-blank="${k}"></b>`;
      const practice=d.practice?esc(practiceActions.find(item=>item.id===d.practice)?.text||''):'';
      return `<div class="cert-wrap"><div class="cert-paper" role="group" aria-label="생태 탐험 인증서"><img class="cert-frame" src="assets/web/cert-frame.webp" alt="" draggable="false">\
<div class="cert-content"><p class="cert-world">생명의 그물 지도 · 생태 탐험대</p><h2 class="cert-title">생태 탐험 인증서</h2>\
<p class="cert-to"><span class="cert-to-part">${out('school','cert-school')}<i>학교</i></span><span class="cert-to-part">${out('grade','cert-short')}<i>학년</i>${out('cls','cert-short')}<i>반</i>\
${out('num','cert-short')}<i>번</i></span><span class="cert-to-part cert-to-name"><i>이름</i>${out('name','cert-name')}</span></p>\
<p class="cert-body">위 탐험가는 생물과 환경의 관계를 관찰하고,<br>직접 설계한 생태계를 시험하고 완성하여<br><strong>생명의 연결을 지킨 생태 탐험가</strong>가 되었으므로 이 인증서를 수여함.</p>\
<p class="certificate-strategies cert-detail">모형의 보전 대책 · ${d.strategies.map(id=>strategies.find(s=>s.id===id)?.name).join(' · ')}${practice?`<br><span class="certificate-practice">내 실천 약속 · ${practice}</span>`:''}</p>\
<div class="cert-foot"><p class="certificate-date cert-date"><i>완료한 날</i>${esc(d.doneOn||certificateDate())}</p><div class="cert-stamp" aria-hidden="true">${icon('leaf')}<span>생태 탐험<br>인증</span></div><p class="cert-giver"><i>수여자</i>생태 탐험가 모아</p></div>\
<small class="certificate-credit">기획·제작: 옐샘 &amp; ⓒ 아이스크림미디어</small></div></div></div>\
<div class="work-footer certificate-actions no-print">${btn('인쇄 / PDF','print','','button primary')}${btn('PNG 저장','cert-png','','button')}${btn('엔딩으로','final-phase','ending','text-button')}${btn('탐험 지도로','go','map','text-button')}</div>\
<div class="cert-form no-print"><p class="cert-note">인쇄한 뒤 학교·반·번호·이름을 직접 적어요.</p></div>`;
    }
    const practiceButton=btn(d.practice?'실천 약속 살펴보기':'생활 속 실천 약속','practice-show','',d.practice?'button subtle':'button primary');
    const certificateButton=btn(`${icon('trophy')} 탐험 인증서 받기`,'final-phase','certificate',d.practice?'button primary':'button');
    return `<div class="ending-scene scene">${riverArt("protect")}<div class="ending-glow"></div><div class="ending-content"><h2>다시 이어진,<br>생명의 그물.</h2>\
<p>네가 찾은 증거와 고친 설계가<br>생물들의 먹이 길을 이어 줬어.</p>${moa('ending-moa')}</div><span class="ending-animal one">${specimenArt("frog")}</span><span class="ending-animal two">${specimenArt("sparrow")}</span></div>\
<div class="ending-report"><div><h3>우리의 작전이 만든 변화</h3>\
<p>${d.strategies.includes('trees')?'숲을 되살릴 나무를 심었어. 물에 남은 오염은 계속 살펴보자.':d.strategies.includes('clean')?'물가에 쌓인 쓰레기를 줄였어. 훼손된 숲도 앞으로 돌봐 주자.':'오염 원인과 서식처를 돌봤어. 물과 숲의 남은 문제도 지켜보자.'}</p>${predictionReview('p10')}</div>${metrics(vals)}</div>\
<div class="work-footer">${btn('지도에서 변화 보기','go','map','button subtle')}${btn(`${icon('play')} 개념 보기`,'concept','p10','button subtle')}${btn(`${icon('play')} 마무리 영상`,'story','finale',
    'button subtle')}${d.practice?practiceButton+certificateButton:certificateButton+practiceButton}</div>`;
  }
  function activityPage(a) {
    setArtStage(a.id);
    const { state } = context;
    const views=[renderObservation,renderClassify,renderRoles,renderExperiment,renderWeb,renderCompare,renderCauses,renderTime,renderStrategy,()=>{const phase=state.drafts.p10.phase;return phase==='report'?reportPage():phase==='design'?finalDesign():endingPage(phase==='certificate');}];
    return `<main id="main" class="page activity-page stage-page" data-phase="${a.id==='p10'?state.drafts.p10.phase:'activity'}"><div class="mission-layout ${a.id==='p10'&&
    state.drafts.p10.phase==='design'?'final-workbench':''}">${helper(a)}<section class="work-area" data-stage="${a.id}" aria-label="${a.title}">${predicting(a.id)?predictionCard(a.id):views[activities.indexOf(a)]()}</section></div>${stageTransport(a)}</main>`;
  }
  return { activityPage, currentGuidance, currentHint, completedFooter };
}
