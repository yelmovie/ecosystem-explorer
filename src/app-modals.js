// Moved from app.js on 2026-12-05 (E2: file size). The code is the same; app.js variables are read and set through UI.
import { UI } from './app.js';
import { setLevel } from './media-gain.js';
import { CREDIT, achievementHtml, activities, app, btn, choice, configureAudio, esc, evidenceCount, icon, mediaPriority, filmOpen, modal, mountNarrationControl, narration, practiceActions, recordStore, render,
 save, scheduleExperiment, stopPlayback, updatePlaybackControls, voiceByText, voiceLines } from './app.js';
export function npcDialogueArt(character) {
  const ratio = '4/5';
  return `<span class="npc-art-frame" data-facing="${character}" aria-hidden="true" style="--npc-frame-ratio:${ratio};--npc-sprite:url('${new URL(`../assets/web/${character}-voice-v4.webp`,import.meta.url).href}')"></span>`;
}
export function showLearningGuide() {
  const note=UI.activityScreen.learningNotes[UI.route],guideId=activities.find(a=>a.id===UI.route)?.guideId||`guide-${UI.route}`,line=voiceLines.find(item=>item.id===guideId);
  const complete=UI.state.completed.includes(UI.route);
  const text=value=>UI.activityScreen.emphasizeConcept(value,note.terms);
  // Before completion the first step is Doto's own hint wording: show Doto as its speaker so the name, portrait and voice agree.
  const direction=complete?line:voiceByText(UI.activityView.currentHint(0),'');
  const guide=direction?.speaker==='도토'?{art:'doto',name:'도토'}:{art:'moa',name:'모아'};
  openModal(`<div class="modal-heading"><h2>모아의 개념·탐험 안내</h2>${btn(icon('close'),'close','','icon-button','aria-label="안내 닫기"')}</div>
    <div class="npc-dialogue-grid">${npcDialogueArt(guide.art)}<section class="learning-directions npc-dialogue-copy"><h3>${guide.name}</h3><p>${esc(complete?line.text:UI.activityView.currentHint(0))}</p></section></div>
    ${complete?`<section class="learning-note"><h3>기억할 개념</h3><p class="learning-core">${text(note.core)}</p>
    ${note.image?`<figure class="learning-picture"><img src="./assets/learning-v2/${note.image}.webp" alt="죽은 나무에서 자라며 양분을 얻는 버섯과 나무 속의 가는 균사" width="1000" height="667"><figcaption>죽은 나무를 분해하는 버섯의 예 · 실 모양의 균사를 크게 나타낸 그림</figcaption></figure>`:''}
    <p>${text(note.clarify)}</p><details><summary>생각 나누기</summary><p>${text(note.question)}</p></details></section>`:''}
`);
  modal.classList.add('learning-guide-modal','npc-art-modal');
  // Each text block in this popup gets the voice that reads exactly that text.
  const voiced=[[modal.querySelector('.learning-directions'),direction],[modal.querySelector('.learning-note'),complete?voiceLines.find(item=>item.id===`note-${UI.route}`):null]];
  const cleanups=voiced.filter(([host,item])=>host&&item).map(([host,item])=>mountNarrationControl(host,item.id,narration));
  UI.modalVoiceCleanup=()=>cleanups.forEach(cleanup=>cleanup());
}
export function showPractice() {
  if(UI.route!=='p10'||!UI.state.completed.includes('p10'))return;
  const d=UI.state.drafts.p10;
  openModal(`<div class="modal-heading"><h2>생활 속 실천 약속</h2></div>
    <p class="practice-intro">내일 해 볼 일을 하나 골라. 고른 까닭을 친구나 가족에게 이야기해 보자.</p>
    <div class="choices practice-choices">${practiceActions.map(item=>choice(item.text,'practice-choice',item.id,d.practice===item.id)).join('')}</div>
    <p class="practice-reason" role="status">${practiceActions.find(item=>item.id===d.practice)?.reason||''}</p>
    ${btn('엔딩으로 돌아가기','close','','button primary')}`);
  modal.classList.add('practice-modal');
  modal.addEventListener('close',()=>{render();app.querySelector('[data-action="practice-show"]')?.focus({preventScroll:true});},{once:true});
}
// Doto's hint is a speech bubble under the guide bar, not a popup: the scene stays in view.
export function showHint(){
  const text=UI.activityView.currentHint(UI.hintLevel);
  const voiceId=`hint-${UI.route}`;
  const guide=app.querySelector('.mission-guide');if(!guide)return;
  narration.stop();UI.hintVoiceCleanup();UI.hintVoiceCleanup=()=>{};
  stopPlayback('일시정지');updatePlaybackControls();clearTimeout(UI.experimentTimer);UI.experimentTimer=undefined;
  UI.hintOpen=true;app.querySelector('[data-action="hint"]')?.setAttribute('aria-expanded','true');
  app.querySelector('.hint-bubble')?.remove();
  guide.insertAdjacentHTML('afterend',`<section class="hint-bubble companion-hint" id="companion-hint" role="region" aria-label="도토의 단계별 힌트"><img class="hint-bubble-doto" src="./assets/web/doto-cat-v4.webp" alt="">\
<div class="hint-bubble-copy"><div class="hint-heading"><h2>도토의 힌트 ${UI.hintLevel+1}/3</h2></div><p>${UI.activityScreen.emphasizeConcept(text,UI.activityScreen.learningNotes[UI.route].terms)}</p>\
<div class="hint-actions">${UI.state.completed.includes(UI.route)?btn('개념 정리','voice-guide','','text-button'):''}${UI.hintLevel<2?btn('다음 힌트','hint-more','','button'):''}${btn('직접 해 볼게!','hint-close','','button hint-close')}</div></div></section>`);
  const bubble=app.querySelector('.hint-bubble');
  const hintLine = voiceByText(text, `hint-${UI.route}`);
  if (hintLine) UI.hintVoiceCleanup = mountNarrationControl(bubble.querySelector('.hint-bubble-copy'), hintLine.id, narration);
  bubble.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
// Doto's map line is a speech bubble above the next-place button, not a popup: the map stays in view.
export function closeMapBubble(focusTrigger=true){
  const bubble=app.querySelector('.map-doto-bubble'),trigger=app.querySelector('.map-companion');
  trigger?.setAttribute('aria-expanded','false');
  UI.mapVoiceCleanup();UI.mapVoiceCleanup=()=>{};
  if(!bubble)return false;
  narration.stop();bubble.remove();if(focusTrigger)trigger?.focus({preventScroll:true});
  return true;
}
export function closeHint(focusTrigger=true){
  const bubble=app.querySelector('.hint-bubble');
  UI.hintOpen=false;const trigger=app.querySelector('[data-action="hint"]');trigger?.setAttribute('aria-expanded','false');
  if(!bubble)return false;
  narration.stop();UI.hintVoiceCleanup();UI.hintVoiceCleanup=()=>{};bubble.remove();
  if(focusTrigger)trigger?.focus({preventScroll:true});
  scheduleExperiment();
  return true;
}
export function openModal(html, variant = '') {
  narration.stop(); UI.modalVoiceCleanup(); UI.modalVoiceCleanup = () => {};
  UI.modalMediaCleanup(); UI.modalMediaCleanup = () => {}; modal._conceptRecallCleanup?.();
  stopPlayback('일시정지');updatePlaybackControls();
  clearTimeout(UI.experimentTimer);UI.experimentTimer=undefined;
  closeMapBubble(false);const hadHint=closeHint(false);
  if(!modal.open)UI.focusBeforeModal=hadHint?app.querySelector('[data-action="hint"]'):document.activeElement;
  modal.querySelector('video')?.pause();modal.classList.remove('story-modal','concept-modal','concept-full','concept-playing','concept-awake','concept-film-ok','hint-modal','learning-guide-modal','practice-modal','npc-art-modal','map-activity-modal');mediaPriority(false);
  if(variant)modal.classList.add(variant);
  modal.innerHTML=html;
  const title=modal.querySelector('h2');if(title){title.id='modal-title';modal.setAttribute('aria-labelledby','modal-title');}
  if(!modal.open)modal.showModal();
  modal.querySelector('button:not(:disabled)')?.focus();
}
export function closeModal() { narration.stop(); UI.modalVoiceCleanup(); UI.modalVoiceCleanup = () => {}; UI.hintOpen=false;app.querySelector('[data-action="hint"]')?.setAttribute('aria-expanded','false');
modal.querySelector('video')?.pause();filmOpen(false);mediaPriority(false);modal.close();UI.focusBeforeModal?.focus?.();scheduleExperiment(); }
// Story films (2026-11-21): the opening story before the first trip to the map, and the closing story when the
// last mission is finished. The pictures carry burned-in captions and the music; Moa's and the villain's lines
// play through the voice player at their cues, so the voice switch still decides whether they speak.
export const STORY={
  intro:{src:'./assets/concepts/story-intro.mp4',poster:'./assets/concepts/story-intro.jpg',title:'처음 이야기',cues:[0.8,8.2,15.8]},
  finale:{src:'./assets/concepts/story-finale.mp4',poster:'./assets/concepts/story-finale.jpg',title:'마무리 이야기',cues:[2.4,8.2,15.6,20.9]},
};
export const STORY_KEY='life-web-map:story-seen';
export const storySeen=kind=>{try{return JSON.parse(localStorage.getItem(STORY_KEY)||'{}')?.[kind]===true;}catch{return false;}};
export function markStory(kind){if(UI.studentState)return;try{const seen=JSON.parse(localStorage.getItem(STORY_KEY)||'{}');seen[kind]=true;localStorage.setItem(STORY_KEY,JSON.stringify(seen));}catch{/* no storage: the story simply shows again next time */}}
// Only the earned ending and its replay lead to the certificate. A film opened in Settings is just a preview.
export function showFinale(){
  const draft=UI.state.drafts.p10;
  const eligible=()=>!UI.studentState&&UI.route==='p10'&&location.hash==='#p10'&&UI.state.drafts.p10===draft&&
    draft.phase==='ending'&&activities.every(a=>UI.state.completed.includes(a.id));
  if(!eligible()){showStory('finale');return;}
  showStory('finale',()=>{
    if(modal.open||!eligible())return;
    draft.phase='certificate';
    save();render(true);
    window.scrollTo(0,0);
  });
}
export function showStory(kind,after){
  const s=STORY[kind];if(!s){after?.();return;}
  const award=kind==='finale'&&!!after;
  const exit=award?'건너뛰고 인증서 받기':kind==='intro'&&(after||UI.route==='map')?'탐험 지도로':'건너뛰기';
  openModal(`<h2 class="sr-only">${s.title}</h2><video class="story-video" playsinline preload="auto" poster="${s.poster}" src="${s.src}" aria-label="${s.title} 영상. 자막이 영상 안에 있어."></video>\
<button class="button story-play" type="button" hidden>${icon('play')} 영상 재생</button><div class="story-bar">${btn(`${exit}${icon('next')}`,'story-skip','','button story-skip')}</div>`);
  modal.classList.add('story-modal');mediaPriority(true);filmOpen(true);
  const video=modal.querySelector('video');video.muted=!UI.state.music&&!UI.state.sfx;
  const playButton=modal.querySelector('.story-play');
  const offerPlay=()=>{if(!modal.open||!modal.contains(video))return;video.controls=true;playButton.hidden=false;};
  playButton.addEventListener('click',()=>video.play().catch(offerPlay));
  video.addEventListener('playing',()=>{if(document.activeElement===playButton)video.focus();playButton.hidden=true;});
  let said=-1;
  const cue=()=>{const i=s.cues.reduce((n,at,j)=>video.currentTime>=at?j:n,-1);if(i<0||i===said||video.paused)return;said=i;narration.play(`story-${kind}-${i+1}`);};
  video.addEventListener('timeupdate',cue);
  video.addEventListener('seeked',()=>{said=s.cues.reduce((n,at,j)=>video.currentTime>=at?j:n,-1)-1;});
  video.addEventListener('pause',()=>{if(!video.ended&&String(narration.state.id).startsWith('story-'))narration.stop();});
  for(const type of ['ended','error'])video.addEventListener(type,()=>{if(modal.open&&modal.contains(video))closeModal();});
  if(UI.state.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)offerPlay();
  else video.play().catch(error=>{
    if(!modal.open||!modal.contains(video))return;
    if(award&&error.name==='NotAllowedError'&&!video.muted){
      video.muted=true;video.controls=true;
      video.play().catch(offerPlay);
    }else offerPlay();
  });
  modal.addEventListener('close',()=>{modal.classList.remove('story-modal');if(!video.error)markStory(kind);after?.();},{once:true});
}
export function showConcept(id, {afterMission=false}={}) {
  const c=UI.activityScreen?.concepts[id];if(!c)return;
  const reduceVideo=UI.state.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
  mediaPriority(true);
  // The top action stays reachable while the bottom controls fade away.
  const exit=btn(`건너뛰기${icon('next')}`,'close','','button concept-skip','aria-label="개념 영상 건너뛰기"');
  openModal(`<div class="concept-top"><div class="modal-heading"><div><div class="eyebrow">${UI.state.completed.includes(id)?'발견을 기록했어!':'개념 한눈에'} · ${c.duration}초</div><h2>${c.title}</h2></div>${exit}</div></div><video class="concept-video" controls playsinline preload="metadata" ${reduceVideo?'':'autoplay'} poster="./assets/concepts/${id}.jpg" aria-label="${c.title} 개념 영상">\
<track kind="captions" srclang="ko" label="한국어" src="./assets/concepts/${id}.vtt">이 브라우저에서는 아래 개념 글을 읽어 줘.</video><div class="concept-dock"><div class="media-status" role="status"></div>\
<details class="concept-transcript"><summary>개념 글로 읽기</summary><ol>${c.lines.map(t=>`<li>${t}</li>`).join('')}</ol></details><div class="concept-footer"><span>영상은 다시 볼 수 있어.</span>${btn(`탐험 계속하기${icon('next')}`,
  'close','','button primary')}</div></div>`);
  modal.classList.add('concept-modal','concept-full');mediaPriority(true);filmOpen(true);
  // The film's own sound follows the effects switch; Moa's caption voices follow the voice switch.
  const video=modal.querySelector('video');video.muted=!UI.state.sfx;
  // While a caption voice plays, the film's sound drops to 30 % (0.2 s glide) and comes back after it.
  let filmLevel=1,filmFade=0;
  const glideFilm=to=>{if(to===filmLevel)return;filmLevel=to;cancelAnimationFrame(filmFade);if(setLevel(video,to,.2))return;const from=video.volume,t0=performance.now();const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/200));
  video.volume=from+(to-from)*k;if(k<1)filmFade=requestAnimationFrame(step);};filmFade=requestAnimationFrame(step);};
  const unduckFilm=narration.subscribe(s=>glideFilm(s.status==='playing'&&String(s.id).startsWith('concept-')?.3:1));
  UI.activityScreen.mountConceptRecall(modal,video,id,c,reduceVideo);
  modal.querySelector('.concept-top').append(...modal.querySelectorAll(':scope>.science-focus-rail'));
  modal.querySelector('.concept-dock').prepend(...modal.querySelectorAll(':scope>.concept-caption'));
  // The bar above and the dock below stand clear of the film: their measured heights frame the picture while it is not playing (scene-stage.css).
  const chrome=[modal.querySelector('.concept-top'),modal.querySelector('.concept-dock')];
  // Chrome height can change as the first frame starts. Write on the next
  // animation frame so we never change the size in a ResizeObserver callback.
  let sizing=0;
  const measureFilm=()=>{
    sizing=0;
    if(!modal.open||!video.isConnected)return;
    const top=chrome[0].offsetHeight+'px',bottom=chrome[1].offsetHeight+16+'px';
    if(modal.style.getPropertyValue('--concept-top')!==top)modal.style.setProperty('--concept-top',top);
    if(modal.style.getPropertyValue('--concept-bottom')!==bottom)modal.style.setProperty('--concept-bottom',bottom);
  };
  const frameFilm=new ResizeObserver(()=>{if(!sizing)sizing=requestAnimationFrame(measureFilm);});
  measureFilm();chrome.forEach(el=>frameFilm.observe(el));
  modal.addEventListener('close',()=>{frameFilm.disconnect();cancelAnimationFrame(sizing);modal.style.removeProperty('--concept-top');modal.style.removeProperty('--concept-bottom');},{once:true});
  // The DOM caption stays for screen readers but is hidden on screen once the film (with its own captions) plays.
  let awakeTimer;const ui=new AbortController();
  const playing=()=>modal.classList.toggle('concept-playing',!video.paused&&!video.ended);
  const wake=()=>{modal.classList.add('concept-awake');clearTimeout(awakeTimer);awakeTimer=setTimeout(()=>modal.classList.remove('concept-awake'),2500);};
  video.addEventListener('playing',()=>{modal.classList.add('concept-film-ok');playing();});
  for(const type of ['play','pause','ended'])video.addEventListener(type,playing);
  for(const type of ['pointermove','pointerdown','keydown'])modal.addEventListener(type,wake,{signal:ui.signal});
  // Moa reads each caption line as its cue starts (voice files are shorter than the 5-second cues).
  let voicedCue=-1;
  const cueVoice=()=>{if(video.paused&&!video.ended)return;const cue=c.cues.reduce((n,at,i)=>video.currentTime>=at?i:n,0);if(cue===voicedCue)return;voicedCue=cue;const item=voiceLines.find(line=>line.id===`concept-${id}-${cue+1}`);if(item)narration.play(item.id);};
  video.addEventListener('timeupdate',cueVoice);
  video.addEventListener('play',()=>{voicedCue=-1;cueVoice();});
  video.addEventListener('pause',()=>{if(!video.ended&&String(narration.state.id).startsWith('concept-'))narration.stop();});
  const controller = new AbortController();
  let mediaUrl = null, disposed = false;
  const isCurrent=()=>!disposed&&modal.open&&modal.querySelector('video')===video;
  UI.modalMediaCleanup = () => {
    disposed = true;
    controller.abort();
    unduckFilm();cancelAnimationFrame(filmFade);
    ui.abort();clearTimeout(awakeTimer);modal.classList.remove('concept-full','concept-playing','concept-awake','concept-film-ok');
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
  };
  const mediaError=()=>{if(!isCurrent())return;modal.classList.remove('concept-film-ok','concept-playing');modal.querySelector('.media-status').textContent='영상을 불러오지 못했어. 아래 개념 글로 확인해 봐.';modal.querySelector('details').open=true;};
  video.addEventListener('error',mediaError);
  video.addEventListener('ended',()=>{
    if(!isCurrent())return;
    if(!afterMission){
      modal.querySelector('.media-status').textContent='개념 확인 완료! 다음 탐험으로 출발해 봐.';
      return;
    }
    closeModal();
  });
  const status=modal.querySelector('.media-status');
  const playHint='재생 버튼을 눌러 개념을 확인해 봐.';
  status.textContent='영상을 불러오는 중이야. 개념 글도 읽을 수 있어.';
  const source=`./assets/concepts/${id}.mp4`;
  const startFilm=src=>{
    video.src=src;
    video.load();
    if(reduceVideo)return;
    const offerPlay=()=>{
      if(!isCurrent())return;
      if(video.error || video.networkState===3)mediaError();
      else status.textContent=playHint;
    };
    video.play().catch(error=>{
      if(!isCurrent())return;
      if(afterMission && error.name==='NotAllowedError' && !video.muted){
        video.muted=true;
        video.play().catch(offerPlay);
      }else offerPlay();
    });
  };
  video.addEventListener('loadedmetadata',()=>{
    if(isCurrent() && reduceVideo)status.textContent=playHint;
  },{once:true});
  video.addEventListener('playing',()=>{status.textContent='';},{once:true});
  // Start inside the completing gesture on tablets. The production Worker supports byte ranges.
  if(afterMission){startFilm(source);return;}
  // Manual scene review must seek even when a static host ignores byte ranges.
  fetch(source, {signal:controller.signal})
    .then(response => {
      if (!response.ok) throw new Error('Video unavailable');
      return response.blob();
    })
    .then(blob => {
      if (!isCurrent()) return;
      mediaUrl = URL.createObjectURL(blob);
      startFilm(mediaUrl);
    })
    .catch(() => { if (!controller.signal.aborted) mediaError(); });
}
// Sound settings: background music (switch + size), effects (switch + size) and voices. The header button turns everything on or off.
// `muted` is kept in the record as "all off" for saves and builds from before the split.
export function setSound(patch) {
  Object.assign(UI.state, patch); UI.state.muted = !UI.state.music && !UI.state.sfx && !UI.state.voice;
  configureAudio(UI.state); if (!UI.state.voice) narration.stop();
  save();
}
export function settings(focus = '') {
  const soundSwitch=(key,name)=>btn(UI.state[key]?'켜짐':'꺼짐',`setting-${key}`,'','button',`role="switch" aria-label="${name}" aria-checked="${UI.state[key]}" aria-pressed="${UI.state[key]}"`);
  const volumeRow=(key,name,value)=>`<div class="setting-row setting-volume">
    <div class="setting-head"><h3>${name}</h3>${soundSwitch(key,name)}</div>
    <div class="setting-slider"><input id="${key}-volume" aria-label="${name} 크기" type="range" min="0" max="100" step="5" value="${value}" ${UI.state[key]?'':'disabled'}><output for="${key}-volume">${value}%</output></div>
  </div>`;
  openModal(`<div data-science-settings><div class="modal-heading"><h2>설정</h2></div><div class="science-settings-body">
  <div class="science-settings-audio">${volumeRow('music','배경 음악',UI.state.musicVolume)}${volumeRow('sfx','효과음',UI.state.sfxVolume)}
  <div class="setting-row"><h3>목소리</h3>${soundSwitch('voice','목소리')}</div><div class="setting-row"><h3>움직임 줄이기</h3>${btn(UI.state.reduced?'켜짐':'꺼짐','reduced','','button',
  `role="switch" aria-label="동작 줄이기" aria-checked="${UI.state.reduced}" aria-pressed="${UI.state.reduced}"`)}</div></div>
  <div class="science-settings-actions">${btn(`${icon('leaf')} 생태 설계 미션`,'play-mission','','button secondary')}${btn('나의 성취 기록','achievement','','button secondary')}${UI.studentState?'':btn('초기화 전 기록 복구','restore-confirm','','button secondary')}</div>
  <details><summary>영상과 탐험 안내</summary><div class="science-settings-actions">
  ${btn('모아의 탐험 안내','about','','button secondary')}${btn('안내 목소리 듣기','welcome-voice','','button secondary')}
  ${btn('처음 이야기 영상','story','intro','button secondary')}${UI.state.completed.includes('p10')?btn('마무리 이야기 영상','story','finale','button secondary'):''}
  </div></details>
  <details><summary>앱 정보 · 배움과 보상</summary><p><b>탐험 목적</b> 숲의 이상 신호를 따라 생물과 환경, 먹이 관계를 조사해요.</p><p><b>미션 보상</b> 다섯 장소를 조사하고 모아의 생태 탐험 지도를 완성해요.</p><p><b>남는 배움</b> 한 생물이나 환경 조건이 바뀌면 다른 생물에도 어떤 일이 생기는지 증거로 설명해요.</p>\
<p>${UI.state.completed.length}/10 활동 완료 · 증거 ${evidenceCount(UI.state)}/5. ${UI.saveError?esc(recordStore.message):'같은 기기와 브라우저에서 이어 할 수 있어요.'}</p><p>${CREDIT}</p></details>
  <details><summary>학생용 가이드</summary><p>장소를 골라 두 활동을 마치고, 관찰한 증거를 모아요. 마지막에 생태계를 설계하고 조건을 바꿔 다시 살펴봐요.</p><p>지도에서 먹이 관계를 어지럽히는 악당을 만나면 원형 버튼이나 스페이스바로 공격해요.</p></details>
  <details><summary>교사용 가이드</summary><details><summary>교사용 도구</summary>${btn(`시연 중 자동재생 버튼 표시 · ${UI.showPlayback?'켜짐':'꺼짐'}`,'teacher-playback','','button secondary',`role="switch" aria-checked="${UI.showPlayback}"`)}<p>아래에서 전체 해금을 켜면 시연 기록으로 자동재생을 사용할 수 있어요.</p><p>게임에서 기록한 설명은 수업에서 학생과 함께 확인해 주세요. 실제 생태계가 회복되는 시간을 예측하는 실험은 아니에요.</p><div class="setting-block">\
<p>모든 장과 10개 활동을 한 번에 열어.<br>시연은 임시 공간에서 진행하며 학생 기록과 분리돼. 새로고침하면 학생 탐험으로 돌아와.</p>${btn(UI.state.unlocked?`${icon('check')} 모든 활동이 열렸어`:`${icon('lock')} 모든 장·활동 한 번에 열기`,'unlock','','button secondary',
  UI.state.unlocked?'disabled':'')}</div></details>${btn('활동 목표·성취기준 보기','about','','button secondary')}${btn('학생 성취 기록 보기·인쇄','achievement','teacher','button secondary')}</details>
  <details><summary>이미지·소리·저작권 고지</summary>\
<p>배경·로고·캐릭터는 생성형 AI 이미지(GPT 이미지)이며, 모아와 도토의 안내는 ElevenLabs로 만든 AI 생성 음성이에요. 활동 효과음은 CC0 소리(Freesound·Kenney·VCSL)와 코드로 만든 소리, 지도 악당과 성취 카드 효과음은 Freesound의 CC0 소리, 성취 카드 그림은 생성형 AI 이미지, 배경 음악은 Suno로 \
만든 곡이에요. 개념 영상 속 효과음은 Kenney Interface Sounds(CC0)예요. 처음·마무리 이야기 영상은 생성형 AI 그림을 Veo(Google Flow·Gemini)로 움직인 영상이에요.</p>${btn('자료 출처와 제작 정보',
  'about','','button secondary')}</details></div>
  <footer class="science-settings-footer">${UI.studentState?'':btn('탐험 기록 초기화','reset-confirm','','button danger')}${btn('닫기','close','','button primary')}</footer></div>`);
  // A switch that was just pressed keeps the keyboard focus after the window is redrawn.
  if(focus)modal.querySelector(`[data-action="${focus}"]`)?.focus();
}

export function about({ curriculum }) { openModal(`<div class="modal-heading"><h2>모아의 탐험 안내</h2>${btn(icon('close'),'close','','icon-button','aria-label="안내 닫기"')}</div><div class="about-content">\
<p>생태 탐험가가 되어 숲의 이상 신호를 조사해. 각 장소의 두 활동을 마치면 다음 장소가 열려.</p><ol><li>지도에서 장소를 골라 조사하기</li><li>관찰·실험·연결의 증거 모으기</li><li>새 생태계를 설계하고 고쳐 보기</li></ol><p class="about-voice"></p>\
<p>진행은 자동으로 저장돼. 이름이나 학번을 입력하지 않아도 돼. 전체 해금은 수업 시연용이며 완료 기록을 만들지 않아.</p><hr><details><summary>교사용 · 활동 목표와 관찰 근거</summary>\
<p>2022 개정 과학과 고시본과 성취기준 문구를 대조했어. 실제 학습 성취와 자유 설명은 수업에서 교사가 확인해 줘.</p>${activities.map(a=>`<section><h3>${a.id.toUpperCase()} · ${a.title}</h3><p>${curriculum[a.id].objective}</p>\
<p>${curriculum[a.id].standards.map(s=>`${s.code} ${s.text}`).join('<br>')}</p>\
<p>함께 나눌 질문 · ${esc(curriculum[a.id].discussion)}</p>${curriculum[a.id].extension?'<p>생산자·소비자·분해자 역할 실험은 먹이 관계를 이해하기 위한 확장 활동이야.</p>':''}</section>`).join('')}</details><h3>제작 정보</h3>\
<p>${CREDIT}<br>배경·로고·캐릭터: 생성형 AI 이미지(GPT 이미지)<br>지도·도토·개념 모션: 코드로 제작<br>이야기 영상: 생성형 AI 그림 + Veo(Google Flow·Gemini)<br>모아·도토·악당 안내: ElevenLabs로 만든 AI 생성 음성<br>활동 효과음: CC0 소리(Freesound·Kenney·VCSL)와 코드로 제작 (출처는 assets/CREDITS.md)<br>지도 악당 효과음: Freesound CC0 (출처는 assets/CREDITS.md)<br>배경 음악: \
Suno 생성 곡<br>개념 영상 속 효과음: <a href="https://kenney.nl/assets/interface-sounds" target="_blank" rel="noopener noreferrer">Kenney Interface Sounds · CC0</a>\
</p><p>교육 참고: 미국 국립공원관리청 NPS (nps.gov), Craters Ecosystem / Create Your Own Marine Food Web.</p><p>생태계 변화는 학습을 위한 단순 모형이야. 실제 회복 시간과 개체수를 예측하지 않아.</p>\
<p class="muted">에셋 권리는 각 권리자에게 있어. 화면 캡처와 제공 자료의 무단 복제·재배포·상업적 이용은 권리자의 허락이 필요해.</p></div>`); UI.modalVoiceCleanup=mountNarrationControl(modal.querySelector('.about-voice'),'about',narration); }
// 나의 성취 기록: the student's sheet, or the teacher's copy with the official wording and a one-page print.
export function showAchievement(teacher=false){
  openModal(`<div class="modal-heading"><h2>${teacher?'학생 성취 기록 (교사용)':'나의 성취 기록'}</h2>${btn(icon('close'),'close','','icon-button','aria-label="성취 기록 닫기"')}</div>${achievementHtml(UI.state,{teacher})}\
<footer class="ach-actions">${teacher?btn('한 장으로 인쇄','print-achievement','','button secondary'):''}${btn('닫기','close','','button primary')}</footer>`,'achievement-modal');
}
// 인증서에 쓰는 완료 날짜 형식: 2026. 11. 22.
