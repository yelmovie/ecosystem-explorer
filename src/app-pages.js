// Moved from app.js on 2026-12-05 (E2: file size). The code is the same; app.js variables are read and set through UI.
import { UI } from './app.js';
import { closeMapBubble, openModal } from './app-modals.js';
import { CREDIT, accessible, activities, app, btn, chapterDone, chapters, esc, evidenceCount, icon, modal, mountNarrationControl, narration, organisms, predictions, roles, strategies } from './app.js';
import { residents } from './residents.js';
export function header() {
  return `${UI.studentState&&!UI.route.startsWith('p')?`<div class="preview-banner" role="status">교사 시연 · 학생 기록은 저장하지 않아. ${btn('학생 탐험으로 돌아가기','preview-exit','','button secondary')}</div>`:''}<header class="topbar">\
<div class="nav-group">${btn(icon('home'),'go','home','icon-button',`aria-label="홈" ${UI.route==='home'?'disabled':''}`)}${btn(icon('back'),'back','','icon-button',`aria-label="이전" ${UI.route==='home'&&
  !UI.historyRoutes.length?'disabled':''}`)}${['home','map'].includes(UI.route)?'':btn(icon('map'),'go','map','icon-button','aria-label="탐험 지도로 가기"')}<a class="brand" href="#home">${icon('leaf')}<span>생명의 그물 지도<small>모아의 생태 탐험</small></span></a></div><nav class="chapter-progress" aria-label="장별 진행">${chapters.map((c,
  i)=>`<span class="${chapterDone(UI.state,i)?'done':activities.find(a=>a.id===UI.route)?.chapter===i?'current':''}" title="${i+1}장 ${c.name}">${chapterDone(UI.state,i)?icon('check'):i+1}</span>`).join('<i></i>')}</nav>\
<div class="nav-group">${UI.route==='map'?rewardSlots():`<span class="evidence-counter">${icon('book')}<span>조사 기록 <b>${evidenceCount(UI.state)}/5</b></span></span>`}${btn(icon(UI.state.muted?'mute':'sound'),'mute','',
  'icon-button',`aria-label="${UI.state.muted?'전체 소리 켜기':'전체 소리 끄기'}" aria-pressed="${UI.state.muted}"`)}${btn(icon('settings'),'settings','','icon-button','aria-label="설정"')}</div></header>`;
}
// Achievement cards (map-reward-cards.js): five slots just before the sound button on the map. A villain's third hit wins its card.
// The teacher preview has no villains, so it shows no slots.
export const rewardSlots = () => UI.mapScreen && !UI.studentState ? UI.mapScreen.rewardSlotsHtml(UI.state.mapHits) : '';
// What a won card finds when its turn comes: the map ('open'), a dialog or hidden tab over it ('wait'), or another screen ('gone').
export const rewardStage = () => UI.route !== 'map' || UI.studentState ? 'gone' : document.hidden || document.querySelector('dialog[open]') ? 'wait' : 'open';
// Title screen (2026-11-22, same layout as 1번 우당탕 힘 실험실): background, Moa and Doto, the logo in the middle and two
// buttons below it. With a record the first button starts over after a confirm; 「이어 하기」 goes back to the saved place.
export const hasRecord = () => Boolean(UI.state.completed.length || UI.state.last !== 'map' || UI.state.drafts.p01.found.length);
export function homePage() {
  const started = hasRecord();
  return `<main id="main" class="home-page title-screen"><div class="title-shade" aria-hidden="true"></div>\
<h1 class="title-logo"><img src="./assets/web/logo.webp" alt="생명의 그물 지도" fetchpriority="high"></h1><div class="title-guide" aria-hidden="true">\
<img class="title-moa" src="./assets/web/moa-human-v4.webp" alt=""><img class="title-doto" src="./assets/web/doto-cat-v4.webp" alt=""></div><div class="title-buttons">\
${started?btn(`이어 하기 ${icon('next')}`,'go',UI.state.last,'button golden hero-start')+btn('새로 시작','new-start','','button title-restart'):btn(`탐험 시작 ${icon('next')}`,'new-start','','button golden hero-start')}</div>\
<p class="title-credit">${CREDIT}</p></main>`;
}
export const nextChapter = () => { const first=chapters.findIndex((_,i)=>!chapterDone(UI.state,i)); return first<0?4:first; };
export const chapterTarget = i => { const acts=activities.slice(i*2,i*2+2); return acts.find(a=>accessible(UI.state,a.id)&&!UI.state.completed.includes(a.id))||acts.find(a=>accessible(UI.state,a.id)); };
export const mapTarget = i => chapters.every((_, n) => chapterDone(UI.state, n)) ? activities.at(-1) : chapterTarget(i);
// The button names its destination in visible words: 「다음: 양분의 정원」, or 「이어서: …」 while a place is half done.
export const mapTargetLabel=(done=chapters.filter((_,i)=>chapterDone(UI.state,i)).length)=>{
  if(done===chapters.length)return '최종 보고';if(!UI.state.completed.length)return '첫 조사 시작';
  const i=nextChapter();return `${UI.state.completed.includes(activities[i*2].id)?'이어서':'다음'}: ${chapters[i].place}`;
};
const PLACE_ART=['./assets/web/bg-pond.webp','./assets/learning-v3/bg-garden.webp','./assets/web/bg-meadow.webp','./assets/learning-v3/bg-wetland.webp','./assets/learning-v3/bg-lab.webp'];
export function showMapActivities(i) {
  const c=chapters[i], links=activities.slice(i*2,i*2+2);
  const next=chapterTarget(i);
  // The place greets the explorer with its own scenery; each activity card says what kind of work waits there.
  const r=residents[i], kind=chapterDone(UI.state,i)?'thanks':'arrive';
  openModal(`<div class="modal-heading"><h2>${c.place}</h2>${btn(icon('close'),'close','','icon-button','aria-label="닫기"')}</div>\
<div class="map-place-art" style="background-image:url('${PLACE_ART[i]}')" ><img src="./assets/web/resident-${r.art}.webp" alt="" height="520" decoding="async">\
<section class="resident-talk"><h3>${r.name} <small>${r.job}</small></h3><p>${r[kind]}</p></section></div>\
<p class="map-place-name">${c.name}</p><div class="map-activities">${links.map(a=>{
    const open=accessible(UI.state,a.id), done=UI.state.completed.includes(a.id);
    return btn(`<span class="map-activity-verb">${a.verb}</span><span class="map-activity-copy"><b>${a.title}</b><small>${open?a.desc:'앞의 탐험을 마치면 열려.'}</small></span>${icon(done?'check':open?'next':'lock')}`,'go',a.id,a===next&&!done?'button primary':'button',open?'':'disabled');
  }).join('')}</div>`, 'map-activity-modal');
  UI.modalVoiceCleanup=speakResident(modal.querySelector('.resident-talk'),i,kind);
}
// A resident says each line aloud by itself once per visit to the app; after that it waits for the button.
const said=new Set();
function speakResident(host,i,kind) {
  const id=`resident-${i+1}-${kind}`, autoplay=UI.state.voice&&!said.has(id);
  said.add(id);
  return mountNarrationControl(host,id,narration,{autoplay});
}
// The first visit to a place goes through its resident; a half-done place is entered directly.
export const forgetResidents = () => { said.clear(); turns.fill(-1); };
export const meetsResident = i => !said.has(`resident-${i+1}-arrive`) && !activities.slice(i*2,i*2+2).some(a=>UI.state.completed.includes(a.id));
// Back on the map after finishing a place: its resident says thanks in a bubble that leaves the map usable.
function residentBubble(page,i,text,more='') {
  const r=residents[i];
  page.insertAdjacentHTML('beforeend',`<section class="hint-bubble map-doto-bubble resident-bubble" id="map-doto-bubble" role="region" aria-label="${r.name}의 말"><img class="hint-bubble-doto" src="./assets/web/resident-${r.art}.webp" alt="">\
<div class="hint-bubble-copy"><div class="hint-heading"><h2>${r.name}</h2>${btn(icon('close'),'map-hint-close','','icon-button',`aria-label="${r.name}의 말 닫기"`)}</div><p>${text}</p>${more}</div></section>`);
  // Only the resident who is speaking nods on the map (screens.css reads body[data-speaker]).
  page.querySelectorAll('.map-resident').forEach(b=>b.classList.toggle('is-talking',Number(b.dataset.value)===i));
  return page.querySelector('.resident-bubble .hint-bubble-copy');
}
export function thankFromResident(i) {
  const page=app.querySelector('.map-screen');
  if(!page||modal.open||page.querySelector('.map-doto-bubble'))return;
  UI.mapVoiceCleanup=speakResident(residentBubble(page,i,residents[i].thanks),i,'thanks');
}
// 2026-12-18: once a place is done its resident stands by the building as a pixel sprite. Feet at these art pixels of
// ecology-map-v3.webp (1672×941), clear of the place medal and its ribbon, the villain's spot, the walkways and the returning animals.
const RESIDENT_SPOTS=[[208,604],[514,254],[1350,338],[1468,616],[1005,800]];
export const mapResidents = () => residents.map((r,i)=>chapterDone(UI.state,i)?btn(`<img src="./assets/web/resident-px-${r.art}.webp" alt="" width="64" height="72" draggable="false">`,'resident-chat',i,'map-resident',
  `data-map-resident style="left:${(RESIDENT_SPOTS[i][0]/1672*100).toFixed(2)}%;top:${(RESIDENT_SPOTS[i][1]/941*100).toFixed(2)}%" aria-label="${r.name}에게 말 걸기"`):'').join('');
// Each press (the sprite, or 「다음 이야기」 in the bubble) says the next of three lines, then starts over. The turn is not saved.
const turns=residents.map(()=>-1);
export function talkWithResident(i) {
  const page=app.querySelector('.map-screen'), r=residents[i];
  if(!page||!r||modal.open||document.querySelector('.rc-layer')||!chapterDone(UI.state,i))return;
  closeMapBubble(false);
  const k=turns[i]=(turns[i]+1)%r.chat.length;
  const copy=residentBubble(page,i,r.chat[k],k<r.chat.length-1?btn(`다음 이야기 ${icon('next')}`,'resident-chat',i,'button secondary resident-more'):'');
  // The learner asked for this line, so it is spoken every time the voice switch is on.
  UI.mapVoiceCleanup=mountNarrationControl(copy,`resident-${i+1}-chat-${k+1}`,narration,{autoplay:UI.state.voice});
  (copy.querySelector('.resident-more')||copy.querySelector('button'))?.focus({preventScroll:true});
}
export function mapPage() {
  const done=chapters.filter((_,i)=>chapterDone(UI.state,i)).length, next=nextChapter();
  const label=mapTargetLabel(done);
  const nextControl=`<div class="map-next-control">${btn(`${label} ${icon('next')}`,'map-enter',next,
    `button golden map-go${done<chapters.length&&!UI.state.reduced?' map-next-cue':''}`,`aria-label="${label.includes(chapters[next].place)?label:`${label} · ${chapters[next].place}`}"`)}
    <div class="map-tools" role="group" aria-label="지도 보기">
      <button class="map-tool" data-map-toggle="overview" aria-label="지도 전체 보기" title="지도 전체 보기" aria-pressed="false">${icon('fit')}</button>
      <button class="map-tool" data-map-toggle="pan" aria-label="손으로 지도 이동" title="손으로 지도 이동" aria-pressed="false">${icon('hand')}</button>
    </div>
  </div>`;
  return `<main id="main" class="map-page map-screen"><h1 class="sr-only">탐험 지도</h1>${nextControl}<div class="map-viewport" role="region" aria-label="탐험 지도. 둥근 장소 점을 누르면 그곳까지 걸어가. 방향키·W A S D로도 걸을 수 있어. 끌어서 지도를 움직일 수 있어.">\
<div class="map-world"><canvas id="map-canvas" aria-hidden="true"></canvas>${webNodes(next)}${mapResidents()}<canvas class="map-actor map-moa" width="64" height="72" aria-hidden="true"></canvas>\
<canvas class="map-actor map-doto" width="64" height="72" aria-hidden="true"></canvas>${btn('<span aria-hidden="true">…</span>','map-hint','','map-companion',
  'aria-label="도토에게 다음 탐험 묻기" aria-expanded="false" aria-controls="map-doto-bubble"')}</div></div></main>`;
}
// 2026-11-30 node map: one drawn medal on each walkway end. Tap → the explorer walks there and the place opens ('chapter').
// The medal carries the place's one name and one state badge (the old name tags above the buildings are gone). No on-screen arrows.
export function webNodes(next) {
  const art=UI.mapScreen.nodeArt;
  return chapters.map((c,i)=>{const p=UI.mapScreen.doorPosition(i),open=accessible(UI.state,activities[i*2].id),restored=chapterDone(UI.state,i);
    const status=restored?'복구 완료':open?'갈 수 있어':`잠김 · ${chapters[i-1]?.place||'앞 장소'}의 두 활동을 마치면 열려`;
    return btn(`<img class="place-medal" src="${art.medal(i)}" alt="" draggable="false">${restored||!open?`<img class="place-badge" src="${restored?art.check:art.lock}" alt="" draggable="false">`:''}<span class="place-name">${c.place}</span>`,'chapter',i,
      `place-node ${restored?'is-done':open?'is-open':'is-locked'}${i===next&&open&&!restored&&!UI.state.reduced?' is-next':''}${UI.mapChapter===i?' selected':''}`,
      `style="left:${p.left}%;top:${p.top}%" aria-label="${c.place} · ${status}. 누르면 그곳까지 걸어가."`);}).join('');
}
export function selectChapter(i) {
  UI.mapChapter=(i+chapters.length)%chapters.length;
  UI.mapView?.select(UI.mapChapter);
  document.querySelectorAll('.place-node').forEach((b,k)=>b.classList.toggle('selected',k===UI.mapChapter));
}
export function showReport(){
  const evidence=id=>UI.state.evidence[id]||UI.state.drafts[id];
  openModal(`<div class="modal-heading"><h2>내 조사 기록</h2>${btn(icon('close'),'close','','icon-button','aria-label="기록 닫기"')}</div><div class="report-detail">\
<p>역할 실험 예상: ${esc(predictions.find(([id])=>id===evidence('p04').prediction)?.[1]||'기록 전')}</p><p>역할 실험 관찰: ${esc(evidence('p04').step===2?roles.find(r=>r.id===evidence('p04').removed)?.result:'기록 전')}</p>\
<p>먹이그물 비교에서 없앤 생물: ${evidence('p06').tested.map(id=>esc(organisms.find(o=>o.id===id)?.name)).join(' · ')||'기록 전'}</p><p>물가 되살리기: ${evidence('p09').selected.map(id=>strategies.find(s=>s.id===id)?.name).join(' · ')||
  '기록 전'}</p><small>완료할 때 남긴 기록이야. 이전 버전 기록은 마지막 저장 상태일 수 있어.</small></div>`);
}
export function screenStatus(isMap) {
  const target = isMap && mapTarget(nextChapter());
  const direct = target?.id === 'p01' ? '첫 활동 시작' : target ? `${target.title} 바로 가기` : '';
  return `<main id="main" class="screen-status" data-screen-load="${UI.failure || 'pending'}">
    <h1 tabindex="-1">${isMap ? '탐험 지도' : '생태 탐험 활동'}</h1>
    <p role="${UI.failure ? 'alert' : 'status'}">${UI.failure ? `${isMap ? '지도를' : '활동을'} 불러오지 못했어. 저장한 기록은 그대로야.` : `${isMap ? '지도를' : '활동을'} 준비하고 있어…`}</p>
    ${UI.failure ? `<div class="button-row">${btn('다시 열기', UI.failure === 'assets' ? 'retry-map-assets' : 'retry-screen')}${direct ? btn(direct, 'continue-without-map', '', 'button primary') : ''}</div>` : ''}
  </main>`;
}