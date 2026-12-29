// Moved from app.js on 2026-12-05 (E2: file size). The code is the same; app.js variables are read and set through UI.
import { UI } from './app.js';
import { bounced, passFingerTaps } from './interactions.js';
import { roleCards } from './data.js';
import { about, closeHint, closeMapBubble, closeModal, openModal, setSound, settings, showAchievement, showConcept, showHint, showLearningGuide, showPractice, showStory } from './app-modals.js';
import { chapterTarget, forgetResidents, hasRecord, mapTarget, meetsResident, nextChapter, selectChapter, showMapActivities, showReport, talkWithResident } from './app-pages.js';
import { accessible, activities, app, btn, canReplay, causes, chapterDone, chapters, choice, clearGuideNote, configureAudio, finalCheck, finishReplay, foodEdges, go, icon, initialState, leaveReplay, levelNames, loadScreen,
 loadStyle, markNextTargets, misses, modal, mountNarrationControl, narration, noteDone, noteHint, noteMiss, notice, nudge, observations, openExtra, organisms, pendingRestoration,
 playSound, practiceActions, recordStore, render, replaying, resting, restoreState, roleTransfer, roles, save, saveCertificatePng, scheduleExperiment, seawaterFeedback, shut, sound, specimens,
 stagePredictions, startReplay, stopPlayback, tag, toast, updatePlaybackControls, voiceByText } from './app.js';
export function dotDate(t=new Date()){return `${t.getFullYear()}. ${t.getMonth()+1}. ${t.getDate()}.`;}
export function markComplete(id) {
  if(UI.state.completed.includes(id)){
    // A finished try-again: keep the better run in the record. Rewards and the map stay as they were.
    if(UI.replayKeep?.id===id&&replaying(UI.state,id)){
      const result=finishReplay(UI.state,id);
      UI.replayKeep=null;
      UI.feedbackEvent={type:'complete',id};
      save();sound(true);
      toast(`다시 도전 끝! ${levelNames[result.level]}${result.better?' · 기록이 더 좋아졌어.':' · 앞의 좋은 기록을 그대로 둘게.'}`);
    }
    return;
  }
  clearTimeout(UI.toastTimer);notice.classList.remove('show');
  UI.state.evidence[id]=JSON.parse(JSON.stringify(UI.state.drafts[id]));
  if(!UI.simulatedPlayback)noteDone(UI.state,id);
  UI.state.completed.push(id);
  const index=activities.findIndex(a=>a.id===id);
  if(index%2===1&&!UI.studentState)pendingRestoration.add(Math.floor(index/2));
  UI.feedbackEvent={type:'complete',id};
  save();sound(true);
}
export function autoRecord() {
  if(UI.activityScreen?.readyToRecord(UI.route,UI.state.drafts[UI.route]))markComplete(UI.route);
}
export function validateComplete(id) {
  const d=UI.state.drafts[id];
  switch(id){
    case'p01':return d.found.length===4;
    case'p02':{if(specimens.some(s=>d.groups[s.id]!==s.type)){toast('상자에 놓은 카드를 다시 눌러. 각 카드의 특징을 두 상자의 기준과 비교해 봐.',true);return false;}if(d.transfer!=='nonliving'){toast(seawaterFeedback.retry,true);return false;}return true;}
    case'p03':{const wrong=roleCards.find(c=>d.roles[c.id]!==c.role);if(wrong){toast(`${wrong.name} 카드에 적힌 모습을 다시 읽어 봐.`,true);return false;}return true;}
    case'p04':return UI.activityScreen.readyToRecord(id,d);
    case'p05':return foodEdges.every(e=>d.edges.includes(e));
    case'p06':return UI.activityScreen.readyToRecord(id,d);
    case'p07':return d.solved.length===2;
    case'p08':return d.seen.length===4&&d.answer==='evidence';
    case'p09':return UI.activityScreen.readyToRecord(id,d);
    default:return false;
  }
}
export function connect(d,id) {
  if(!d.selected){d.selected=id;UI.chainedSource='';return;}
  if(d.selected===id){d.selected='';UI.chainedSource='';return;}
  const edge=`${d.selected}>${id}`;
  if(!foodEdges.includes(edge)){
    const canStart=foodEdges.some(e=>e.startsWith(`${id}>`)&&!d.edges.includes(e));
    if(UI.chainedSource===d.selected&&canStart){d.selected=id;UI.chainedSource='';return;}
    const name=v=>organisms.find(o=>o.id===v).name,open=foodEdges.find(e=>e.startsWith(`${d.selected}>`)&&!d.edges.includes(e));
    nudge(`${UI.route}:edge`,[...UI.activityScreen.retryNotes.p05(foodEdges.includes(`${id}>${d.selected}`)),open?`${name(d.selected)}에서 시작한 건 좋아. 먹이 수첩을 열어 누가 먹는지 찾아봐.`
      :`${name(d.selected)}에서 나가는 화살표는 더 없어. 먹이 수첩에서 방금 고른 생물을 눌러 봐.`]);shut('p05',d.selected,id);d.selected='';UI.chainedSource='';return;
  }
  if(d.edges.includes(edge)){d.selected=id;UI.chainedSource='';return;}
  const from=d.selected;
  d.edges.push(edge);playSound('connect');delete misses[`${UI.route}:edge`];
  // Vary the praise by what the new link did to the web; it describes only the link just made.
  const name=v=>organisms.find(o=>o.id===v).name,eats=d.edges.filter(e=>e.endsWith(`>${id}`)).length,eaten=d.edges.filter(e=>e.startsWith(`${from}>`)).length;
  const obj=n=>n+((n.charCodeAt(n.length-1)-0xAC00)%28?'을':'를'),few=['','한','두','세','네'];
  toast(`이었어! ${name(from)} → ${name(id)}. ${eats>1?`먹이가 ${few[eats]||eats} 가지라서 한쪽이 줄어도 다른 먹이가 있어.`
    :eaten>1?`${obj(name(from))} 먹는 생물이 ${few[eaten]||eaten} 종류야. 길이 갈라졌어.`:'양분이 먹히는 쪽에서 먹는 쪽으로 옮겨 가.'}`);
  UI.feedbackEvent={type:'connect',value:id};
  d.selected=UI.activityScreen.nextConnection(d.edges,from,id);
  UI.chainedSource=d.selected;
}
const changed=new Set(); // slots changed since the last wrong try: turning one card back and forth does not ask for the verdict
export function checkCause(d) {
  if(!['action','change','impact'].every(k=>d.picks[k]!==undefined))return;
  if(d.recheck?.length)return; // after a wrong try, wait until as many cards have been changed as were wrong
  if(!['action','change','impact'].every(k=>d.picks[k]===0)){
    const names={action:'사람의 행동',change:'환경 변화',impact:'생물의 영향'},wrong=['action','change','impact'].filter(k=>d.picks[k]!==0).map(k=>names[k]),key=`p07:${d.row}`;
    d.recheck=wrong.map(()=>'any');changed.clear(); // how many (the note says it too), not which slot
    nudge(key,UI.activityScreen.retryNotes.p07(wrong));shut('p07','clue');
    return;
  }
  delete misses[`p07:${d.row}`];d.recheck=[];UI.activityScreen.forget('p07');
  const row=String(d.row);
  if(d.solved.includes(row))return;
  d.solved.push(row);
  if(d.row===0){d.row=1;d.picks={};toast('물가의 원인을 찾았어! 이번에는 숲의 단서를 이어 봐.');playSound('discover');}
}
export function recordTime(d) {
  const end=d.position<=5?'before':d.position>=95?'after':'';
  // The picture starts as 「변화 전」, so whoever pushes it to the end has seen both.
  for(const seen of end==='after'?['before','after']:[end])if(end&&!d.seen.includes(`${d.policy}:${seen}`))d.seen.push(`${d.policy}:${seen}`);
}
// Settings: the music and the effects follow their size sliders while they move.
export function checkSort(d){
  if(!specimens.every(s=>d.groups[s.id]))return;
  const back=specimens.filter(s=>d.groups[s.id]!==s.type);
  if(!back.length){if(!d.transfer){delete misses['p02:sort'];toast(UI.activityScreen.proofNotes.p02);}return;}
  for(const s of back)delete d.groups[s.id];
  UI.selectedSpecimen='';shut('p02',...back.map(s=>s.id));nudge('p02:sort',UI.activityScreen.retryNotes.p02(back,back.filter(s=>s.type==='nonliving').length));
}
export function checkRoles(d){
  if(!roleCards.every(c=>d.roles[c.id]))return;
  const back=roleCards.filter(c=>d.roles[c.id]!==c.role);
  if(!back.length){delete misses['p03:roles'];if(!UI.state.completed.includes('p03'))toast(UI.activityScreen.proofNotes.p03);return;}
  for(const r of back)delete d.roles[r.id];
  UI.selectedRole='';shut('p03',...back.map(c=>c.id));nudge('p03:roles',UI.activityScreen.retryNotes.p03(back.map(c=>c.name)));
}
// The new example at the end of p02/p03 can be tapped as a choice or dropped into a box: both land here.
export function placeTransfer(d,value){
  if(!specimens.every(s=>d.groups[s.id]===s.type))return false;
  if(value==='nonliving'){d.transfer=value;playSound('discover');}else{d.transfer='';shut('p02','seawater');nudge('p02:sea',UI.activityScreen.retryNotes.p02sea);}
  return true;
}
export function placeRoleTransfer(d,value){
  if(!roleCards.every(c=>d.roles[c.id]===c.role))return false;
  if(value===roleTransfer.answer){d.transfer=value;playSound('discover');delete misses['p03:transfer'];}else{d.transfer='';shut('p03','mold');nudge('p03:transfer',UI.activityScreen.retryNotes.p03mold(value));}
  return true;
}
export function placeCause(d,item,group){
  const [key,n]=item.split(':');
  if(key!==group){noteMiss('p07');toast(`이 카드는 「${{action:'사람의 행동',change:'환경 변화',impact:'생물의 영향'}[key]}」 칸에 놓아 봐.`,true);return false;}
  if(d.recheck?.length&&d.picks[group]!==Number(n)&&!changed.has(group)){changed.add(group);d.recheck.pop();}
  d.picks[group]=Number(n);playSound('connect');return true;
}
// Listeners registered once by app.js, where they stood before the move.
let lastTap={t:-1e9,x:0,y:0},bounce=null;
export const isBounce=e=>e===bounce;
// Drawing the page again stops the voice, so a line waits until the page is drawn and the sound cue is over.
const sayOrb=id=>setTimeout(()=>{if(UI.state.voice&&UI.route==='p06')narration.play(id);},350);
// P06: the nutrient orb goes to the next organism (by tap or by drag). True when the screen changed.
export function moveOrb(d,value){
  const {orbMove,orbEnded,orbLines,p06Step,reads}=UI.activityScreen,[web,to]=value.split(':'),step=p06Step(d),removed=step==='intro'?'':d.removed;
  if(!(step==='orb'||(step==='intro'&&web==='A')))return false;
  const got=orbMove(removed,web,to);
  if(got==='over')return false;
  if(got==='no'){toast('화살표가 없는 곳이야. 화살표를 따라가 봐.',true);return false;}
  if(got==='gone'){toast('거기는 비었어. 다른 화살표를 찾아봐.',true);return true;}
  playSound(got==='moved'?'connect':got==='done'?'discover':'error');
  if(got==='stuck'){toast(orbLines.stuck);sayOrb('orb-p06-stuck');}
  if(got==='done'){toast(removed?orbLines.way:orbLines.fed);sayOrb(removed?'orb-p06-way':'orb-p06-fed');}
  // The finished board stays until its line is over (at least a moment), so the arrival or the gap is seen before the next question.
  if(removed?orbEnded(removed,'A')&&orbEnded(removed,'B'):got==='done'){
    const latest=performance.now()+9000,next=()=>{
      if(UI.state.drafts.p06!==d)return;
      if(UI.route==='p06'&&String(narration.state.id).startsWith('orb-p06')&&narration.state.status==='playing'&&performance.now()<latest){setTimeout(next,200);return;}
      reads.add('p06:'+(removed||'intro'));if(UI.route==='p06'){clearGuideNote();render();}};
    setTimeout(next,UI.state.reduced?900:2600);
  }
  return true;
}
export function installActions() {
passFingerTaps(window);
// Capture: this sees each click first, so the action buttons and the dialog's outside-tap close agree on a bounce.
// Every tap restarts the wait, so a run of quick taps on one spot counts once.
document.addEventListener('click',e=>{if(bounced(e,lastTap))bounce=e;if(e.detail)lastTap={t:e.timeStamp,x:e.clientX,y:e.clientY};},true);
document.addEventListener('click',e=>{
  if(e.target.closest('summary')&&UI.playback.running){stopPlayback('일시정지');updatePlaybackControls();}
  if(UI.interactions?.isSuppressed()){e.preventDefault();return;}
  // With a card picked, the whole p02/p03 box takes it, not only the name on top (2026-12-25).
  const el=e.target.closest('[data-action]')||e.target.closest('.work-area:has(:is(.drag-card,.role-token).selected) :is(.sort-zone,.role-zone)')?.querySelector('.zone-label');if(!el||el.disabled)return;
  if(isBounce(e))return;
  // A press while the choices rest still answers: the clue line pulses once, and so does what has to be looked at again (no sound, no progress).
  if(resting(el)&&!UI.simulatedPlayback){for(const n of app.querySelectorAll('.mission-guide .next-cue,.work-area:not(.is-thinking) .next-target')){n.classList.remove('rest-nudge');void n.offsetWidth;n.classList.add('rest-nudge');setTimeout(()=>n.classList.remove('rest-nudge'),600);}return;}
  const action=el.dataset.action,value=el.dataset.value,d=UI.state.drafts[UI.route];
  if(UI.guideNote&&!['hint','hint-more','hint-close','mute','settings'].includes(action)){clearTimeout(UI.guideTimer);UI.guideNote=null;}
  configureAudio(UI.state);
  if(action==='skip'){const main=document.querySelector('#main');main?.setAttribute('tabindex','-1');main?.focus();return;}
  if(action==='story-skip'){closeModal();return;}
  if(action==='story'){showStory(value);return;}
  // Title 「시작하기」 takes the first trip; 「새로 시작」 (a record exists) asks first. The reset keeps one backup for
  // 「초기화 전 기록 복구」 in the settings, the same as 「탐험 기록 초기화」. The teacher preview never resets.
  if(action==='new-start'||action==='new-start-reset'){
    if(action==='new-start'&&hasRecord()&&!UI.studentState){openModal(`<div class="modal-heading"><h2>기존 탐험 기록을 지우고 새로 시작할까?</h2></div><p>지금 기록은 초기화 전 백업 한 개로 남아서 설정의 「초기화 전 기록 복구」로 되돌릴 수 있어. \
이전 백업은 이번 기록으로 바뀌어.</p><div class="button-row">${btn('기록 유지','close','','button primary')}${btn('기록 지우고 시작','new-start-reset','','button danger')}</div>`);return;}
    if(action==='new-start-reset'){if(UI.studentState)return;const fresh=recordStore.reset();if(!fresh){toast(recordStore.message,true);return;}UI.state=fresh;pendingRestoration.clear();forgetResidents();UI.saveError=false;UI.historyRoutes=[];}
    if(!UI.studentState){showStory('intro',()=>go('map'));return;}
    go('map');return;
  }
  if(action==='go'){go(value);return;}
  if(action==='retry-map-assets'&&UI.route==='map'){UI.failure=undefined;render(true);return;}
  if(action==='retry-screen'){location.reload();return;}
  if(action==='continue-without-map'&&UI.route==='map'){
    const target=mapTarget(nextChapter());if(target&&accessible(UI.state,target.id))go(target.id);return;
  }
  if(action==='play-mission'){
    // From the settings window: close it first, and the mission returns focus to the settings button.
    const opener=modal.contains(el)?(closeModal(),app.querySelector('[data-action="settings"]')||el):el;
    stopPlayback('일시정지');updatePlaybackControls();narration.stop();
    openExtra(opener, () => Promise.all([loadScreen.mission(),loadStyle('./play-mission.css',document.querySelector('link[href$="npc-conversation.css"]'))]), ([module]) => module.openPlayMission());
    return;
  }
  if(action==='back'){
    if(UI.route==='p10'&&UI.state.drafts.p10.phase!=='report'){
      const phases={certificate:'ending',ending:'design',design:'report'};
      UI.state.drafts.p10.phase=phases[UI.state.drafts.p10.phase];save();render();window.scrollTo(0,0);return;
    }
    const previous=UI.historyRoutes.pop();UI.goingBack=true;go(previous||(UI.route.startsWith('p')?'map':'home'));return;
  }
  if(action==='close'){closeModal();return;}
  if(action==='settings'){settings();return;}
  if(action==='about'){openExtra(el, () => import('./teaching-content.js'), about);return;}
  if(action==='concept'){showConcept(value);return;}
  if(action==='playback-toggle'){
    if(UI.playback.running)stopPlayback('일시정지');
    else{if(UI.playback.finished)UI.playback.cursor=0;UI.playback.running=true;UI.playback.message='';UI.playback.finished=false;}
    updatePlaybackControls();scheduleExperiment();return;
  }
  if(action==='playback-speed'){
    const speed=Number(value);if(![.5,1,2].includes(speed))return;
    UI.playback.speed=speed;render();return;
  }
  if(!UI.simulatedPlayback&&d&&UI.playback.running){stopPlayback();updatePlaybackControls();}
  if(action==='voice-guide'){showLearningGuide();return;}
  // Settings 「안내 목소리 듣기」: Moa's welcome (then the story line), the voice the title screen used to offer.
  if(action==='welcome-voice'){
    if(narration.state.status==='playing'&&['welcome','home-story'].includes(narration.state.id)){narration.stop();return;}
    narration.play('welcome');if(!UI.state.voice)toast('목소리를 켜면 들을 수 있어요.');return;
  }
  if(action==='practice-show'){showPractice();return;}
  if(action==='practice-choice'){
    const practice=practiceActions.find(item=>item.id===value);
    if(UI.route!=='p10'||!UI.state.completed.includes('p10')||!practice)return;
    d.practice=value;playSound('pick');save();
    modal.querySelectorAll('[data-action="practice-choice"]').forEach(button=>{
      const selected=button.dataset.value===value;
      button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
      button.firstElementChild.outerHTML=selected?icon('check'):'<span class="choice-dot"></span>';
    });
    modal.querySelector('.practice-reason').textContent=practice.reason;
    return;
  }
  if(action==='map-hint'){
    if(UI.route!=='map')return;
    const next=chapters[nextChapter()].place;
    const text=chapters.every((_,i)=>chapterDone(UI.state,i))
      ? '모든 조사를 마쳤어! 이제 우리가 찾은 생명의 연결을 보고하러 가자.'
      : `다음은 ${next}${(next.charCodeAt(next.length-1)-0xAC00)%28>0?'이야':'야'}. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!`;
    const page=app.querySelector('.map-screen'),trigger=app.querySelector('.map-companion'),open=app.querySelector('.map-doto-bubble');
    if(!page)return;
    if(open){closeMapBubble();return;}
    page.insertAdjacentHTML('beforeend',`<section class="hint-bubble map-doto-bubble" id="map-doto-bubble" role="region" aria-label="도토의 말"><img class="hint-bubble-doto" src="./assets/web/doto-cat-v4.webp" alt="">\
<div class="hint-bubble-copy"><div class="hint-heading"><h2>도토</h2>${btn(icon('close'),'map-hint-close','','icon-button','aria-label="도토의 말 닫기"')}</div><p>${text}</p></div></section>`);
    trigger?.setAttribute('aria-expanded','true');
    const mapLine=voiceByText(text,'map-');
    if(mapLine)UI.mapVoiceCleanup=mountNarrationControl(app.querySelector('.map-doto-bubble .hint-bubble-copy'),mapLine.id,narration);
    app.querySelector('.map-doto-bubble button')?.focus({preventScroll:true});
    return;
  }
  if(action==='map-hint-close'){closeMapBubble();return;}
  if(action==='resident-chat'){if(UI.route==='map')talkWithResident(Number(value));return;}
  if(action==='hint'||action==='hint-more'||action==='hint-close'){
    if(action==='hint-close'){closeHint();return;}
    if(action==='hint'&&UI.hintOpen&&app.querySelector('.hint-bubble')){closeHint();return;}
    UI.hintLevel=action==='hint-more'?Math.min(2,UI.hintLevel+1):0;
    if(!UI.simulatedPlayback){noteHint(UI.state,UI.route,UI.hintLevel+1);save();}
    playSound('hint');showHint();return;
  }
  if(action==='report-details'){showReport();return;}
  if(action==='food-guide'){
    const asked=UI.activityScreen.again('p05'); // the two that were joined wrongly: tapping one of their records opens the web again
    openModal(`<div class="modal-heading"><h2>먹이 수첩</h2>${btn(icon('close'),'close','','icon-button','aria-label="수첩 닫기"')}</div>${asked.length?'<p class="food-guide-ask">방금 고른 생물의 기록을 읽고 눌러 봐.</p>':''}<div class="food-guide-list">${organisms.map(o=>{
      const art=UI.activityScreen.specimenArt(o.id,'inline-art'),text=UI.activityScreen.foodEvidence[o.id];
      return asked.includes(o.id)?btn(`${art}<span><b>${o.name}</b><span>${text}</span></span>`,'food-look',o.id,'food-look'):`<article>${art}<div><h3>${o.name}</h3><p>${text}</p></div></article>`;}).join('')}</div>`);return;
  }
  if(action==='food-look'){
    if(!UI.activityScreen.again('p05').includes(value))return;
    UI.activityScreen.forget('p05');playSound('pick');closeModal();toast(`${organisms.find(o=>o.id===value).name}: ${UI.activityScreen.foodEvidence[value]}`);markNextTargets();return;
  }
  if(action==='mute'){const on=UI.state.muted;setSound({music:on,sfx:on,voice:on});render();return;}
  if(action==='setting-music'||action==='setting-sfx'||action==='setting-voice'){const key=action.slice(8);setSound({[key]:!UI.state[key]});render();settings(action);return;}
  if(action==='reduced'){UI.state.reduced=!UI.state.reduced;save();render();settings(action);return;}
  // A try-again ends first, so its finished answers go back into the student's record and not into the demo copy.
  if(action==='unlock'){leaveReplay();UI.studentState=UI.state;UI.state=restoreState(JSON.parse(JSON.stringify(UI.state)));UI.state.unlocked=true;render();settings();toast('교사 시연을 시작했어. 학생 기록은 변경하지 않아.');return;}
  // A try-again begun in the demo ends with it: its set-aside answers are the demo's, not the student's.
  if(action==='preview-exit'){if(!UI.studentState)return;if(UI.replayKeep){UI.activityScreen?.forget(UI.replayKeep.id);UI.replayKeep=null;}UI.state=UI.studentState;UI.studentState=null;clearTimeout(UI.experimentTimer);closeModal();UI.historyRoutes=[];go('map');return;}
  if(action==='reset-confirm'){openModal(`<div class="modal-heading"><h2>새 탐험을 시작할까?</h2></div><p>현재 원본을 초기화 전 백업 한 개로 남기고 새 탐험을 시작해. 이전 백업은 이번 기록으로 교체돼. 백업에 실패하면 초기화하지 않아.</p><div class="button-row">${btn('취소',
  'settings','','button primary')}${btn('기록 지우기','reset','','button danger')}</div>`);return;}
  // The answers set aside by 「다시 도전」 belong to the record that goes away: leaving the activity must not write them into the new one.
  if(action==='reset'){if(UI.studentState)return;const fresh=recordStore.reset();if(!fresh){toast(recordStore.message,true);return;}UI.replayKeep=null;UI.state=fresh;pendingRestoration.clear();forgetResidents();UI.saveError=false;closeModal();UI.historyRoutes=[];UI.goingBack=true;go('home');return;}
  if(action==='restore-confirm'){if(UI.studentState)return;openModal(`<h2>초기화 전 기록을 복구할까?</h2><p>현재 탐험 대신 마지막 초기화 전 백업을 불러와. 현재 작업이 필요하다면 취소해 줘.</p>${btn('취소','settings')}${btn('백업 복구','restore-backup')}`);return;}
  if(action==='restore-backup'){if(UI.studentState)return;const restored=recordStore.restoreBackup();if(!restored){toast(recordStore.message,true);return;}UI.replayKeep=null;UI.state=restored;UI.saveError=false;closeModal();UI.historyRoutes=[];go('home');return;}
  if(action==='completion-next'){if(modal.open)closeModal();go(value);return;}
  if(action==='chapter'){
    const i=Number(value);if(!chapterTarget(i)){toast(i>0?`${chapters[i].place}: 아직 잠긴 곳이야. ${chapters[i-1].place}의 두 활동을 마치면 열려.`:'앞 장소의 두 활동을 먼저 마쳐 줘.',true);return;}
    selectChapter(i);sound();if(UI.mapView&&!UI.mapView.travel(i,()=>showMapActivities(i)))toast('이곳까지 갈 길을 찾지 못했어.',true);return;
  }
  if(action==='map-enter'){
    const i=Number(value),target=mapTarget(i);if(!target||el.disabled)return;
    selectChapter(i);sound();
    if(UI.mapView&&!UI.mapView.travel(i,()=>{if(UI.route!=='map'||!accessible(UI.state,target.id))return;if(meetsResident(i))showMapActivities(i);else go(target.id);},true))toast('이곳까지 갈 길을 찾지 못했어.',true);
    return;
  }
  if(action==='complete'){if(value===UI.route&&validateComplete(value)){markComplete(value);render();}return;}
  if(action==='print'){window.print();return;}
  if(action==='achievement'){showAchievement(value==='teacher');return;}
  if(action==='replay-start'){
    if(value!==UI.route||!canReplay(UI.state,value)||UI.simulatedPlayback)return;
    UI.replayKeep={id:value,drafts:JSON.parse(JSON.stringify(UI.state.drafts[value]))};startReplay(UI.state,value);
    UI.state.drafts[value]=initialState().drafts[value];for(const key of Object.keys(misses))if(key.startsWith(value+':'))delete misses[key];
    UI.activityScreen?.forget(value);
    UI.activityScreen?.orbReset();
    UI.hintOpen=false;UI.hintLevel=0;UI.selectedSpecimen='';UI.selectedRole='';save();render();window.scrollTo(0,0);
    toast('다시 도전! 이번에는 도움을 덜 받고 해 볼까? 카드와 지도는 그대로야.');return;
  }
  if(action==='print-achievement'){const root=document.documentElement;root.classList.add('print-ach');addEventListener('afterprint',()=>root.classList.remove('print-ach'),{once:true});window.print();return;}
  if(action==='cert-png'){const paper=app.querySelector('.cert-paper');if(paper)saveCertificatePng(paper).then(()=>toast('인증서 PNG를 저장했어.')).catch(()=>{});return;}
  if(!d)return;
  switch(action){
    // L1: the prediction picked before the activity; it is compared on the finished screen.
    case'stage-predict':if(!stagePredictions[UI.route]?.options.some(([key])=>key===value))return;UI.state.predictions[UI.route]=value;playSound('pick');break;
    case'cause-pick':if(!placeCause(d,value,value.split(':')[0]))return;checkCause(d);break;
    case'specimen-pick':UI.selectedSpecimen=UI.selectedSpecimen===value?'':value;playSound('pick');break;
    case'specimen-place':if(!UI.selectedSpecimen){toast(UI.activityScreen.again('p02').length?'시간 태엽을 돌려 돌아온 카드를 다시 살펴봐.':'옮길 카드를 고르면 분류를 바꿀 수 있어.');return;}d.groups[UI.selectedSpecimen]=value;UI.selectedSpecimen=UI.activityScreen.nextUnplaced(specimens,d.groups,'p02');playSound('connect');checkSort(d);break;
    case'role-pick':UI.activityScreen.looked('p03',value);UI.selectedRole=UI.selectedRole===value?'':value;playSound('pick');break;
    case'mold-look':if(!UI.activityScreen.looked('p03','mold'))return;playSound('pick');toast(roleTransfer.text);break;
    case'cause-look':if(!UI.activityScreen.looked('p07','clue'))return;playSound('pick');toast(causes[d.row].keys);break;
    case'role-place':if(!UI.selectedRole){toast('관찰 카드를 고르면 역할을 바꿀 수 있어.');return;}d.roles[UI.selectedRole]=value;UI.selectedRole=UI.activityScreen.nextUnplaced(roleCards,d.roles,'p03');playSound('connect');checkRoles(d);break;
    case'observe':d.current=d.current===value?'':value;playSound('pick');break;
    case'observe-answer':{const o=observations.find(o=>o.id===d.current);if(!o||d.found.includes(o.id))return;if(Number(value)===o.correct){d.found.push(o.id);d.current='';playSound('discover');
    delete misses[`p01:${o.id}`];toast(o.proof);}else nudge(`p01:${o.id}`,[o.why?.[value]||o.retry[0],o.retry[1],o.retry[2]]);break;}
    case'transfer':if(!placeTransfer(d,value))return;break;
    case'remove-role':if(d.removed===value)return;d.removed=value;d.ran=false;d.restored=false;d.step=0;d.answer='';d.prediction='';break;
    case'prediction':if(d.ran)return;d.prediction=value;d.ran=true;d.restored=false;d.step=0;d.answer='';UI.playback.running=true;UI.playback.cursor=0;playSound('experiment');break;
    case'experiment-skip':if(!d.ran||d.step>=2)return;d.step=2;break;
    case'experiment-restore':if(d.step===2&&!d.restored){d.restored=true;UI.playback.message='';d.log.push(`${d.removed}:${d.prediction}`);d.log=d.log.slice(-30);}break;
    case'experiment-read':{const[target,pick]=value.split(':'),role=roles.find(r=>r.id===target);if(d.step<2||target!==d.removed||(d.restored&&d.answer===role.prediction))return;
      if(Number(pick)!==role.place){nudge('p04:read',UI.activityScreen.retryNotes.p04read(target,Number(pick)));break;}
      // Tapping what changed in the forest is the observation; it records the result the model showed (the old explanation pick).
      delete misses['p04:read'];playSound('discover');d.answer=role.prediction;
      if(!d.restored){d.restored=true;UI.playback.message='';d.log.push(`${d.removed}:${d.prediction}`);d.log=d.log.slice(-30);}break;}
    case'edge':connect(d,value);break;
    case'undo-edge':d.edges.pop();d.selected='';UI.chainedSource='';break;
    case'compare-predict':{playSound('pick');const[target,guess]=value.split(':');if(!['grasshopper','frog'].includes(target)||d.tested.includes(target))return;d.predict[target]=guess;break;}
    case'cause-impact':if(d.solved.length<2)return;playSound('pick');d.impact=d.impact===value?'':value;break;
    // The organism that is asked about leaves both webs; the steps before it (prediction, orb, effects) come first.
    case'compare-remove':{const {p06Step,p06Next}=UI.activityScreen;if(p06Step(d)!=='remove'||value!==p06Next(d))return;
      d.removed=value;d.tested.push(value);playSound('experiment');sayOrb('orb-p06-again');break;}
    case'orb-move':if(!moveOrb(d,value))return;break;
    // 2026-12-24 [4과14-01] the time wheel. Each thing sent to its side writes the same draft fields the drag board writes
    // (groups/transfer), so saves and records keep their shape and the board stays usable.
    case'p02-wheel':{if(UI.route!=='p02'||document.querySelector('.mini-layer')||!UI.activityScreen.wheelItems(d.groups,d.transfer).length)return;
      UI.activityScreen.mountTimeWheel({groups:{...d.groups},transfer:d.transfer,reduced:UI.state.reduced,sound:kind=>playSound(kind),say:id=>{if(UI.state.voice)narration.play(id);},
        onSeen:id=>UI.activityScreen.looked('p02',id),onStep:id=>{const s=specimens.find(x=>x.id===id);if(s)d.groups[s.id]=s.type;else d.transfer='nonliving';delete misses['p02:sea'];save();},
        onDone:()=>{narration.stop?.();UI.selectedSpecimen='';checkSort(d);autoRecord();save();render();}});
      return;}
    // 2026-12-24: the torch search writes the same picks/solved the card board writes, so saves keep their shape.
    case'p07-torch':{if(UI.route!=='p07'||d.solved.includes(String(d.row))||document.querySelector('.mini-layer'))return;const row=d.row;
      UI.activityScreen.mountTorch({row,reduced:UI.state.reduced,sound:kind=>playSound(kind),say:id=>{if(UI.state.voice)narration.play(id);},
        onDone:()=>{narration.stop?.();if(d.row===row){d.picks={action:0,change:0,impact:0};d.recheck=[];checkCause(d);}autoRecord();save();render();}});
      return;}
    case'compare-effect':{const[who,pick]=value.split(':'),{p06Effects,effectAnswers,retryNotes}=UI.activityScreen;if(!p06Effects(d)||!Object.hasOwn(effectAnswers,who))return;
      if(effectAnswers[who]===pick){(d.effects||={})[who]=pick;delete misses['p06:effect'];playSound('discover');}else nudge('p06:effect',retryNotes.p06effect(who));break;}
    case'compare-answer':if(value==='paths')d.answer=value;else{d.answer='';nudge('p06:why',UI.activityScreen.retryNotes.p06(value));}break;
    case'time-policy':d.policy=value;d.position=0;recordTime(d);playSound('experiment');break;
    case'time-jump':d.position=Number(value);recordTime(d);break;
    case'time-read':{const{reads,riverReading,riverRead,riverSpots,spotAt,retryNotes,proofNotes}=UI.activityScreen;if(!riverReading(d))return;
      const r=el.closest('.time-spots').getBoundingClientRect(),spots=riverSpots[d.policy],spot=value?spots.find(s=>s.id===value):spotAt(spots,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,r.width,r.height);
      if(!spot){nudge('p08:read',retryNotes.p08(d.policy));break;}
      if(reads.has(`p08:${d.policy}:${spot.id}`))return;
      reads.add(`p08:${d.policy}:${spot.id}`);delete misses['p08:read'];playSound('discover');
      if(riverRead(d,'neglect')&&riverRead(d,'protect')){d.answer='evidence';if(!UI.state.completed.includes('p08'))toast(proofNotes.p08);}
      break;}
    case'restore':case'garden':UI.stagePlay?.act(value);return; // the scene changes in place (restore-day.js, glass-garden.js)
    case'role-transfer':if(!placeRoleTransfer(d,value))return;break;
    case'final-start':d.phase='design';break;
    case'final-finish':
      if(!d.shock||!finalCheck(d).success)return;
      if(!d.doneOn)d.doneOn=dotDate();
      markComplete('p10');
      d.phase='ending';
      break;
    case'final-phase':if(['ending','certificate'].includes(value)&&(!d.shock||!finalCheck(d).success))return;d.phase=value;break;
    default:return;
  }
  autoRecord();save();render();
});
modal.addEventListener('input',e=>{
  const key={'music-volume':'musicVolume','sfx-volume':'sfxVolume'}[e.target.id];if(!key)return;
  UI.state[key]=Number(e.target.value);modal.querySelector(`output[for="${e.target.id}"]`).textContent=`${UI.state[key]}%`;
  configureAudio(UI.state);save();
});
document.addEventListener('input',e=>{
  if(e.target.id!=='time-range'||UI.route!=='p08'||!UI.activityScreen)return;
  if(!UI.simulatedPlayback){stopPlayback();updatePlaybackControls();}
  const d=UI.state.drafts.p08,keys=document.activeElement===e.target;d.position=Number(e.target.value);recordTime(d);
  if(UI.activityScreen.riverReading(d)){ // the handle reached 「변화 후」: now the picture is read
    d.position=100;save();playSound('discover');render();if(keys)document.querySelector('.time-spot')?.focus({preventScroll:true});return;
  }
  save();
  document.querySelector('.time-scene').classList.toggle('whole',d.position>=95);
  document.querySelector('.changed-scene').style.clipPath=`inset(0 0 0 ${100-d.position}%)`;
  document.querySelector('.comparison-handle').style.setProperty('--handle-position',`${100-d.position}%`);
  document.querySelector('.time-observation span').textContent=`확인한 장면 ${d.seen.length}/4`;
  markNextTargets();
});
}
