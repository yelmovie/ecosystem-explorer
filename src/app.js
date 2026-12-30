import { createNarration, mountNarrationControl } from './narration.js';
import { voiceLines } from './voice-lines.js';
import { saveCertificatePng } from './certificate-png.js';
import {mountCertificateWax} from './certificate-wax.js';
// D13: low-memory or 4-core tablets drop the frosted blur and keep near-opaque panels (same as 10 earthsea).
if((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4))document.documentElement.classList.add('lite-glass');
let voiceControls = [], modalVoiceCleanup = () => {}, modalMediaCleanup = () => {}, hintVoiceCleanup = () => {};
// A concept video keeps media priority while its caption voices start and stop.
const narration = createNarration({ isMuted: () => !state.voice, duck: value => mediaPriority(value || (modal.open && modal.matches('.concept-modal,.story-modal'))), onEnd: id => chainedVoice[id] && narration.play(chainedVoice[id]) });
// Who is speaking right now (moa / doto / villain / resident), for pictures that move while a voice is heard.
narration.subscribe(s => { const who = s.status === 'playing' && s.audible === true && voiceLines.find(line => line.id === s.id)?.speaker; document.body.dataset.speaker = who ? (who === '모아' ? 'moa' : who === '도토' ? 'doto' : who === '매듭 악당' ? 'villain' : 'resident') : ''; });
// Lines that follow another line when it finishes: home welcome → story bubble, ending scene → our strategy's change.
const chainedVoice = { welcome: 'home-story' };
const voiceByText = (text, prefix) => voiceLines.find(line => !line.retired && line.id.startsWith(prefix) && line.text === String(text).replace(/\s+/g, ' ').trim());
let mapVoiceCleanup = () => {};
// Map villain bubbles: the knot villain's voice for the same words. A guide or Doto line already playing is not cut off.
function villainVoice(text) {
  const line = voiceLines.find(item => item.id.startsWith('villain-') && item.text === text);
  const busy = narration.state.status === 'playing' && !String(narration.state.id).startsWith('villain-');
  if (line && !busy) narration.play(line.id);
}
const villainSpeaking = text => narration.state.status === 'playing' && voiceLines.some(line => line.id === narration.state.id && line.id.startsWith('villain-') && line.text === text);
function voiceControl(host, id, caption = false) {
  if (!host) return;
  if (caption) { const text = document.createElement('p'); text.className = 'voice-caption'; text.textContent = voiceLines.find(line => line.id === id)?.text || ''; text.style.cssText = 'font-size:var(--support-size,16px);line-height:1.5;margin:4px 0;'; host.append(text); }
  voiceControls.push(mountNarrationControl(host, id, narration));
}
import { loadScreen, loadStyle, waitForScreen, mapAssetsReady } from './screen-loaders.js';
import { createRecordStore } from './storage.js';
import { configureAudio, playSound, setActivityCues, playMapCue, playCardCue, playStep, stopAudio, mediaPriority, filmOpen, startMusic, setMusic } from './audio.js';
import { chapters, activities, observations, specimens, seawaterFeedback, roleTransfer, roles, roleCards, predictions, organisms, foodEdges, strategies, causes, practiceActions, stagePredictions } from './data.js';
import { SAVE_KEY, initialState, restoreState, accessible, evidenceCount, chapterDone, finalCheck } from './engine.js';
import { noteTry, noteHint, noteDone, achievementHtml, startReplay, finishReplay, replaying, canReplay, levelNames } from './achievement.js';
import { autoRecord, checkCause, checkRoles, checkSort, connect, finishGarden, placeCause, placeRoleTransfer, placeTransfer } from './app-actions.js';
import { closeHint, closeMapBubble, closeModal, settings, showAchievement, showConcept, showFinale, showStory, storySeen } from './app-modals.js';
import { hasRecord, header, homePage, mapPage, mapTargetLabel, nextChapter, rewardStage, screenStatus, selectChapter, thankFromResident } from './app-pages.js';
import { installActions, isBounce } from './app-actions.js';

const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const notice = document.querySelector('#notice');
const paths = {
  fit: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z"/>',
  home: '<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>', back: '<path d="m13 5-7 7 7 7M6 12h15"/>', next: '<path d="m10 5 7 7-7 7M4 12h13"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>', map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>',
  sound: '<path d="M11 4 6 8H3v8h3l5 4V4ZM15 8q5 4 0 8M18 4q9 8 0 16"/>', mute: '<path d="M11 4 6 8H3v8h3l5 4V4Zm5 5 6 6m0-6-6 6"/>',
  pause: '<path d="M8 4v16M16 4v16"/>', settings: '<path d="m9 3-1 3-3 1v4l-2 1 2 2v3l3 1 1 3h6l1-3 3-1v-3l2-2-2-1V7l-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
  leaf: '<path d="M5 19C-1 7 9 2 21 3c1 12-5 20-16 16Zm0 0L16 8"/>', search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  web: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="11" cy="19" r="2"/><path d="m7 5 10 1M6 7l4 10M18 8l-6 9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>', flag: '<path d="M5 22V3c6-5 9 5 15 0v11c-6 5-9-5-15 0"/>',
  book: '<path d="M12 5C8 2 4 2 2 3v16c4-1 7 0 10 2 3-2 6-3 10-2V3c-2-1-6-1-10 2Zm0 0v16"/>', check: '<path d="m5 12 5 5L20 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>', play: '<path d="m7 3 15 9-15 9Z"/>', hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4a1.5 \
1.5 0 0 1 3 0v7m0-.5V5.5a1.5 1.5 0 0 1 3 0V13m0-4.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5c-2.2 0-3.6-.8-4.9-2.3L3.3 15.4a1.6 1.6 0 0 1 2.4-2.1L8 15"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>', close: '<path d="m5 5 14 14M19 5 5 19"/>', trophy: '<path d="M7 3h10v7a5 5 0 0 1-10 0V3ZM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 3v6m-5 0h10"/>',
   info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-11v1"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`;
const esc = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (label, action, value = '', cls = 'button', attrs = '') => `<button class="${cls}" data-action="${action}" data-value="${esc(value)}" ${attrs}>${label}</button>`;
const moa = (cls = '') => `<img class="moa ${cls}" src="./assets/web/moa-human-v4.webp" alt="생태 탐험가 모아" draggable="false">`;
const tag = text => `<span class="tag">${text}</span>`;
const CREDIT = '기획·제작: 옐샘 &amp; ⓒ 아이스크림미디어';
const choice = (label, action, value, on = false, disabled = false) => btn(`${on ? icon('check') : '<span class="choice-dot"></span>'}<span class="choice-label">${label}</span>`, action, value, `choice ${on ? 'selected' : ''}`, `aria-pressed="${on}" ${disabled ? 'disabled' : ''}`);
let browserStorage;
try { browserStorage = localStorage; } catch { browserStorage = null; }
const recordStore = createRecordStore(browserStorage);
let state = recordStore.state, loadWarning = recordStore.message, saveError = !!loadWarning;
let studentState = null;
const pendingRestoration = new Set();
// Map places whose opening has been heard: the markers open when the app starts, then each newly opened one, held only in memory,
// so a redraw, reload or revisit never repeats it. The teacher's open-everything preview never sounds it.
const openPlaces = s => chapters.map((_, i) => accessible(s, activities[i * 2].id));
let heardOpen = openPlaces(state);
// One opening cue (a soft opening, then small bells) once the map has settled and no dialog, card or voice is on; given up after 20 s.
// 2026-12-22: on the map one voice at a time: the villain's line, then the resident's thanks, then the flower note.
// Waits (up to 20 s) while a dialog, a won card, a villain line, a resident bubble or any voice is on screen.
function whenMapQuiet(main, fn, wait = 0) {
  const from = performance.now();
  const attempt = () => {
    if (route !== 'map' || !main.isConnected || performance.now() - from > 20000) return;
    const busy = document.hidden || document.querySelector('dialog[open],.rc-layer,.map-doto-bubble,.map-encounter-clear:not([hidden])') || narration.state.status === 'playing';
    if (busy) { setTimeout(attempt, 250); return; }
    fn();
  };
  setTimeout(attempt, wait);
}
function announceOpening() {
  const from = performance.now();
  const attempt = () => {
    if (route !== 'map' || studentState || performance.now() - from > 20000) return;
    if (document.hidden || document.querySelector('dialog[open],.rc-layer') || narration.state.status === 'playing') { setTimeout(attempt, 200); return; }
    configureAudio(state); playMapCue('unlock');
  };
  setTimeout(attempt, 450);
}
let stagePlay=null; // P09 the river (restore-day.js), P10 the glass (glass-garden.js): mounted once, changed in place
let feedbackEvent;
// P01 magnifier, this visit only: the mark it was left on (id) or a free place in the scene ([x,y] as fractions).
let lensAt=null,lensPoint=null,lensTime=0;
let selectedSpecimen='', selectedRole='', hintLevel=0, hintOpen=false, chainedSource='';
let playback={running:false,speed:1,cursor:0,message:'',finished:false}, simulatedPlayback=false;
let mapNote = '', route = '', mapView, mapWeb, mapQuest, mapChapter = 0, historyRoutes = [], goingBack = false, toastTimer, focusBeforeModal, experimentTimer;
let mapScreen, mapAssets, activityScreen, activityView, interactions, failure;
let screenRequest, extraRequest;
const missionEntry = () => btn('생태 설계 미션', 'play-mission', '', 'play-mission-entry');
let replayKeep = null; // { id, drafts }: the finished answers set aside by 「다시 도전」
function leaveReplay() { if (!replayKeep) return; const { id, drafts } = replayKeep; replayKeep = null; activityScreen?.forget(id); state.drafts[id] = drafts; if (state.achievement?.[id]) delete state.achievement[id].run; save(); }
function save() {
  if (studentState) return;
  // While trying a finished activity again, the save keeps its finished answers until the new try is finished.
  saveError = !recordStore.save(replayKeep ? { ...state, drafts: { ...state.drafts, [replayKeep.id]: replayKeep.drafts } } : state);
  if (saveError) toast(recordStore.message);
}
// Activity feedback is shown inside the guide line at the top, so it never covers the choices, slots or results it talks about.
// It stays until the next tap (or 8 s). The map, the title and open dialogs keep the floating notice.
let guideNote = null, guideTimer;
const misses = {};
function showGuideNote() {
  const guide = app.querySelector('.mission-guide'), cue = guide?.querySelector('.next-cue span');
  const on = !!(guideNote && cue && !modal.open);
  guide?.classList.toggle('has-note', on); guide?.classList.toggle('note-error', on && guideNote.error);
  if (on) cue.textContent = guideNote.text;
  return on;
}
function clearGuideNote() { clearTimeout(guideTimer); if (!guideNote) return; guideNote = null; if (app.querySelector('.mission-guide.has-note')) markNextTargets(); }
// Wrong tries step up: where to look again, then a clue to compare, then half of it worked together.
function nudge(key, lines) { const n = misses[key] = (misses[key] || 0) + 1; noteMiss(key.split(':')[0], Math.min(n, lines.length)); toast(lines[Math.min(n, lines.length) - 1], true); if (['p01', 'p04', 'p06', 'p08'].includes(key.slice(0, 3))) think(n); return n; }
// 2026-12-26: in the other activities the choices do not come back by time. They open when the clue has been looked at again:
// p02 p03 p05 p07 here (progress.js, shutChoices), p09 and p10 in their own scenes. A finished activity is never shut.
function shut(id, ...what) { if (!state.completed.includes(id) || replaying(state, id)) activityScreen.lookAgain(id, ...what); }
// A8 (2026-12-05): after a wrong try the choices rest for a moment so the clue gets read; pressing fast at random no
// longer finishes an activity. Nothing is taken away and the next try is not counted against the student.
let thinkUntil = 0, thinkTimer;
const thinking = el => thinkUntil > Date.now() && !el.closest('.work-footer,.npc-dialogue-voice,[data-action="concept"],[data-action="voice-guide"]');
const resting = el => !!el.closest('.work-area') && (el.getAttribute('aria-disabled') === 'true' || thinking(el));
function think(n) { if (simulatedPlayback) return; thinkUntil = Date.now() + (n > 1 ? 1800 : 1200); applyThink(); }
function applyThink() {
  const area = app.querySelector('.work-area'), left = thinkUntil - Date.now();
  area?.classList.toggle('is-thinking', left > 0);
  area?.querySelectorAll('[data-think]').forEach(el => { el.removeAttribute('data-think'); el.removeAttribute('aria-disabled'); });
  if (!area) return;
  const shutNow = activityScreen?.shutChoices(route);
  area.querySelectorAll('button[data-action]:not([disabled]),[data-drag]').forEach(el => { if (shutNow && el.matches(shutNow) || el.matches('button') && thinking(el)) { el.dataset.think = ''; el.setAttribute('aria-disabled', 'true'); } });
  if (left > 0) { clearTimeout(thinkTimer); thinkTimer = setTimeout(applyThink, left + 20); }
}
// The achievement record (achievement.js): a wrong try and the help step it got. The teacher's auto-play is not the student.
// E2 (2026-12-05): moved modules read and set these app.js variables through UI.
export const UI = {
  showPlayback:false,
  get activityScreen() { return activityScreen; }, set activityScreen(v) { activityScreen = v; },
  get activityView() { return activityView; }, set activityView(v) { activityView = v; },
  get chainedSource() { return chainedSource; }, set chainedSource(v) { chainedSource = v; },
  get experimentTimer() { return experimentTimer; }, set experimentTimer(v) { experimentTimer = v; },
  get failure() { return failure; }, set failure(v) { failure = v; },
  get feedbackEvent() { return feedbackEvent; }, set feedbackEvent(v) { feedbackEvent = v; },
  get focusBeforeModal() { return focusBeforeModal; }, set focusBeforeModal(v) { focusBeforeModal = v; },
  get goingBack() { return goingBack; }, set goingBack(v) { goingBack = v; },
  get guideNote() { return guideNote; }, set guideNote(v) { guideNote = v; },
  get guideTimer() { return guideTimer; }, set guideTimer(v) { guideTimer = v; },
  get hintLevel() { return hintLevel; }, set hintLevel(v) { hintLevel = v; },
  get hintOpen() { return hintOpen; }, set hintOpen(v) { hintOpen = v; },
  get hintVoiceCleanup() { return hintVoiceCleanup; }, set hintVoiceCleanup(v) { hintVoiceCleanup = v; },
  get historyRoutes() { return historyRoutes; }, set historyRoutes(v) { historyRoutes = v; },
  get interactions() { return interactions; }, set interactions(v) { interactions = v; },
  get mapChapter() { return mapChapter; }, set mapChapter(v) { mapChapter = v; },
  get mapScreen() { return mapScreen; }, set mapScreen(v) { mapScreen = v; },
  get mapView() { return mapView; }, set mapView(v) { mapView = v; },
  get mapVoiceCleanup() { return mapVoiceCleanup; }, set mapVoiceCleanup(v) { mapVoiceCleanup = v; },
  get modalMediaCleanup() { return modalMediaCleanup; }, set modalMediaCleanup(v) { modalMediaCleanup = v; },
  get modalVoiceCleanup() { return modalVoiceCleanup; }, set modalVoiceCleanup(v) { modalVoiceCleanup = v; },
  get playback() { return playback; }, set playback(v) { playback = v; },
  get replayKeep() { return replayKeep; }, set replayKeep(v) { replayKeep = v; },
  get route() { return route; }, set route(v) { route = v; },
  get saveError() { return saveError; }, set saveError(v) { saveError = v; },
  get selectedRole() { return selectedRole; }, set selectedRole(v) { selectedRole = v; },
  get selectedSpecimen() { return selectedSpecimen; }, set selectedSpecimen(v) { selectedSpecimen = v; },
  get simulatedPlayback() { return simulatedPlayback; }, set simulatedPlayback(v) { simulatedPlayback = v; },
  get state() { return state; }, set state(v) { if (v !== state) { activityScreen?.reads.clear(); } state = v; }, // another record: what was only seen on screen (p06) starts over
  get stagePlay() { return stagePlay; },
  get studentState() { return studentState; }, set studentState(v) { studentState = v; },
  get toastTimer() { return toastTimer; }, set toastTimer(v) { toastTimer = v; }
};
export { CREDIT, accessible, achievementHtml, activities, app, btn, canReplay, causes, chapterDone, chapters, choice, clearGuideNote, configureAudio, esc, evidenceCount, finalCheck, finishReplay, foodEdges, go,
 icon, initialState, leaveReplay, levelNames, loadScreen, loadStyle, markNextTargets, mediaPriority, filmOpen, misses, modal, mountNarrationControl, narration, noteDone, noteHint, noteMiss, notice, nudge,
 observations, openExtra, organisms, pendingRestoration, playSound, practiceActions, predictions, recordStore, render, replaying, resting, restoreState, roleTransfer, roles, save, saveCertificatePng,
 scheduleExperiment, seawaterFeedback, shut, sound, specimens, stagePredictions, startReplay, stopPlayback, strategies, tag, toast, updatePlaybackControls, voiceByText, voiceLines };
function noteMiss(id, step = 1) { if (simulatedPlayback) return; noteTry(state, id, step); save(); }
function toast(text, error = false) { if(error){configureAudio(state);playSound('error');}
  text = String(text).replace(/\s+/g, ' ');
  if (!modal.open && app.querySelector('.mission-guide')) { notice.classList.remove('show'); guideNote = { text, error }; clearTimeout(guideTimer); guideTimer = setTimeout(clearGuideNote, 8000); showGuideNote(); return; }
  notice.textContent = text; notice.className = `toast show ${error ? 'error' : ''}`; clearTimeout(toastTimer); toastTimer = setTimeout(() => notice.classList.remove('show'), 5200); }
function sound(success=false) { configureAudio(state); playSound(success?'success':'tap'); }

function go(next) { if(route === next) render(); else location.hash = next; }
function openExtra(button, load, open) {
  extraRequest?.abort();
  const request = extraRequest = new AbortController();
  button.setAttribute('aria-busy', 'true');
  waitForScreen(load(), request.signal).then(value => {
    if (button.isConnected && !document.querySelector('dialog[open]')) open(value);
  }, () => {
    if (!request.signal.aborted && button.isConnected) toast('불러오지 못했어. 새로고침한 뒤 다시 열어 줘.', true);
  }).finally(() => button.removeAttribute('aria-busy'));
}
function loadRoute(isMap) {
  if (screenRequest) return;
  const request = screenRequest = new AbortController();
  const { signal } = request;
  // The card styles load with the map; a failed stylesheet must not keep the map from opening.
  const code = isMap ? (mapScreen || Promise.all([loadScreen.map(), loadStyle('./reward-cards.css').catch(() => {}), loadStyle('./map-web.css').catch(() => {}), loadStyle('./map-quest.css').catch(() => {})]).then(([module]) => module)) : Promise.all([
    loadScreen.activity(),
    loadStyle('./concept-focus.css', document.getElementById('experience-style')),
    loadStyle('./stage-layout.css', document.getElementById('glass-style')),
    loadStyle('./activity-polish.css').catch(() => {}),
    loadStyle('./mini-game.css').catch(() => {}),
    loadStyle('./orb.css').catch(() => {}),
    loadStyle('./restore-day.css').catch(() => {}),
    loadStyle('./glass-garden.css').catch(() => {}),
    loadStyle('./time-wheel.css').catch(() => {}),
    loadStyle('./torch.css').catch(() => {}),
  ]).then(([module]) => module);
  const moduleReady = waitForScreen(Promise.resolve(code), signal).then(module => {
    if (isMap) { mapScreen = module; module.bindRewardSound(name => { configureAudio(state); playCardCue(name); }); module.bindAchievementOpen(() => showAchievement()); }
    else {
      activityScreen = module;
      activityView ||= module.createActivityView({
        btn, choice, icon, tag, moa, esc, missionEntry, playback,
        get state() { return state; }, get route() { return route; },
        get studentState() { return studentState; }, get showPlayback() { return UI.showPlayback; }, get hintOpen() { return hintOpen; },
        get selectedSpecimen() { return selectedSpecimen; }, set selectedSpecimen(value) { selectedSpecimen = value; },
        get selectedRole() { return selectedRole; }, set selectedRole(value) { selectedRole = value; },
      });
      interactions ||= module.mountInteractions(interactionHandlers);
    }
  });
  // Start the map images together with its code, only after entering the map.
  const assetsReady = isMap ? mapAssetsReady(signal).then(assets => { mapAssets = assets; }) : Promise.resolve();
  Promise.all([
    moduleReady.catch(() => { failureFor('code'); }),
    assetsReady.catch(() => { failureFor('assets'); }),
  ]).then(() => {
    if (screenRequest !== request) return;
    screenRequest = undefined;
    if (!signal.aborted) redrawLoadedScreen();
  });
  function failureFor(kind) {
    if (signal.aborted || screenRequest !== request) return;
    failure = kind;
    screenRequest = undefined;
    request.abort();
    redrawLoadedScreen();
  }
}
function redrawLoadedScreen() {
  const focused = document.activeElement;
  render(!modal.open && (focused === document.body || focused?.closest('.screen-status')));
}
function render(focusHeading = false) {
  narration.stop(); voiceControls.forEach(cleanup => cleanup()); voiceControls = [];
  hintVoiceCleanup(); hintVoiceCleanup = () => {}; mapVoiceCleanup(); mapVoiceCleanup = () => {}; hintOpen = false;
  const active=document.activeElement;
  const compareKeyboard=active?.matches('[data-action^="compare-"]:focus-visible');
  const focusAction=active?.dataset?.action,focusValue=active?.dataset?.value;
  mapView?.dispose();mapView=null;mapWeb?.dispose();mapWeb=null;mapQuest?.dispose();mapQuest=null;
  // A map-only note (flowers) must not stay on top of the activity the explorer just walked into.
  if(route!=='map'&&mapNote){if(notice.textContent===mapNote)notice.classList.remove('show');mapNote='';}
  document.documentElement.classList.toggle('reduced-motion',state.reduced);
  configureAudio(state);
  setMusic(route==='p10'&&['ending','certificate'].includes(state.drafts.p10.phase)?'final':'main');
  document.body.dataset.route=route;
  const a=activities.find(a=>a.id===route), isMap=route==='map';
  setActivityCues(!!a);
  const waiting = failure || (isMap && (!mapScreen || !mapAssets)) || (a && !activityView);
  syncStageViewport();
  if (!waiting && a) autoRecord();
  app.innerHTML=header()+(waiting?screenStatus(isMap):isMap?mapPage():a?activityView.activityPage(a):homePage());
  const certificate=app.querySelector('.cert-paper');if(certificate)mountCertificateWax(certificate,{label:'생태 탐험\n탐구 인증',art:'assets/web/certificate-wax-seal-20261123.webp',reduced:state.reduced,onImpact:()=>{configureAudio(state);playMapCue('hit',2);}});
  if (waiting && !failure) loadRoute(isMap);
  if (app.querySelector('.ending-scene')) {
    voiceControl(app.querySelector('.ending-content'), 'ending-scene');
    chainedVoice['ending-scene'] = voiceByText(app.querySelector('.ending-report p')?.textContent, 'ending-change-')?.id || null;
  }
  app.querySelectorAll('.report-record').forEach((host, index) => { if (state.completed.includes(['p02','p04','p06','p08','p09'][index])) voiceControl(host.querySelector('div'), `summary-${index+1}`); });
  if (app.querySelector('.cert-form')) voiceControl(app.querySelector('.cert-form'), 'ending');
  if(isMap && !waiting) {
    const main = document.querySelector('#main'), landscape = mapAssets.landscape;
    landscape.className = 'map-landscape'; landscape.alt = ''; landscape.draggable = false;
    main.querySelector('.map-world').prepend(landscape);
    const restoredSites=studentState?[]:[...pendingRestoration];
    mapView=mapScreen.mountMap(main,state,{assets:mapAssets,save,preview:!!studentState,tone:(kind,hits)=>{configureAudio(state);playMapCue(kind,hits);},say:villainVoice,speaking:villainSpeaking,onEncounterSave:(before,
    patch)=>mapScreen.awardRewardCards(before,patch,{hits:()=>state.mapHits,stage:rewardStage,speaking:()=>narration.state.status==='playing',settled:()=>mapWeb?.sync()}),cardTurn:mapScreen.rewardCardTurn,reduced:state.reduced||
    matchMedia('(prefers-reduced-motion: reduce)').matches,selected:mapChapter,restoredSites,onStep:playStep,onMove:(p,walking)=>mapQuest?.move(p,walking),onArrive:i=>{if(i!==mapChapter)selectChapter(i);},onTravel:busy=>{const b=document.querySelector('.map-go');
    if(!b)return;b.disabled=busy;if(busy)b.setAttribute('aria-busy','true');else b.removeAttribute('aria-busy');b.innerHTML=busy?'길을 따라 이동 중…':`${mapTargetLabel()} ${icon('next')}`;}});
    mapScreen.guideRestored(chapters.map((_,i)=>chapterDone(state,i)));
    mapWeb=mapScreen.mountWeb(main,{state,restoredSites,reduced:state.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches,
      sound:()=>{if(narration.state.status!=='playing'){configureAudio(state);playSound('connect');}}});
    // 2026-12-16: seeds, flowers, leaf arrows, banner and sparrows (decoration and play; not part of the record).
    mapQuest=mapScreen.mountQuest(main,{state,preview:!!studentState,next:nextChapter(),reduced:state.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches,
      sound:kind=>{if(narration.state.status!=='playing'){configureAudio(state);playSound(kind);}},say:text=>whenMapQuiet(main,()=>{toast(text);mapNote=notice.textContent;})});
    // After the unlock sound the place's resident says thanks, unless a dialog or a won card is on screen.
    if(restoredSites.length)whenMapQuiet(main,()=>thankFromResident(restoredSites.at(-1)),1800);
    if(!studentState){pendingRestoration.clear();const now=openPlaces(state),fresh=now.some((open,i)=>open&&!heardOpen[i]);heardOpen=now;if(fresh)announceOpening();}
    if(studentState||chapters.some((_,i)=>chapterDone(state,i)))mapScreen.mountRepair(main,{state,save,sound:kind=>{configureAudio(state);playSound(kind);},kind:'clean',preview:!!studentState,available:chapters.map((c,
    i)=>({id:i,label:c.title||c.name||`${i+1}번 구역`})).filter(c=>studentState||chapterDone(state,c.id))});
  }
  if(focusHeading && !modal.open) {
    const heading = app.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');heading?.focus({preventScroll:true});
  } else if(focusAction&&!modal.open) {
    const same=Array.from(app.querySelectorAll('[data-action]')).find(b=>!b.disabled&&b.dataset.action===focusAction&&b.dataset.value===focusValue);
    const fallback=app.querySelector('.activity-complete [data-action="completion-next"], .hotspot:not(.found), .experiment-controls button:not(:disabled), .orb-ask .choice, .orb-node.pick, [data-action="cause-pick"], [data-action="role-transfer"], [data-action="final-finish"]');
    if(compareKeyboard&&!same&&app.querySelector('.orb-boards[data-step="orb"]')){
      const target=app.querySelector('.next-cue');
      target.tabIndex=-1;target.focus({preventScroll:true});
    }else (same||fallback)?.focus({preventScroll:true});
  }
  if (!waiting && a) markNextTargets();
  placeObservationPins();mountStagePlay();
  updatePlaybackControls();scheduleExperiment();
  // Consume the completion once, after saving and drawing the result. Revisiting it is silent.
  const event=feedbackEvent;
  feedbackEvent=undefined;
  activityScreen?.playFeedback(event,state.reduced);
  if(event?.type==='complete' && event.id===route && !simulatedPlayback && !modal.open){
    if(route==='p10'&&!studentState&&activities.every(a=>state.completed.includes(a.id)))showFinale();
    else showConcept(route,{afterMission:true});
  }
}
// P09, P10: the scene changes in place, so a tap there saves and moves the guide line on without drawing the page again.
function mountStagePlay(){
  stagePlay?.dispose();stagePlay=null;
  const board=app.querySelector('.orb-boards[data-step="orb"]');
  if(route==='p06'&&board){
    const d=state.drafts.p06;
    stagePlay=activityScreen.mountOrbTrial({
      reduced:state.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches,
      sound:kind=>{if(board.isConnected&&!modal.open&&!document.hidden)playSound(kind);},
      finish(){
        if(!board.isConnected||route!=='p06'||d!==state.drafts.p06)return;
        activityScreen.reads.add('p06:'+d.removed);
        const keyboard=!modal.open&&document.activeElement.matches('.next-cue');
        clearGuideNote();render();
        if(keyboard&&document.activeElement===document.body)app.querySelector('.orb-ask .choice')?.focus({preventScroll:true});
      },
    });
    return;
  }
  if(!['p09','p10'].includes(route)||!activityScreen)return;
  const id=route,draft=state.drafts[id],ctx={draft,toast,nudge,reduced:state.reduced,sound:kind=>{configureAudio(state);playSound(kind);},
    changed(){save();const[done,all]=activityScreen.activityProgress(id,draft),chip=app.querySelector('.step-chip');if(chip)chip.lastChild.textContent=`${done}/${all}`;markNextTargets();}};
  stagePlay=id==='p09'?activityScreen.mountRestoreDay(app.querySelector('.rd'),{...ctx,done:state.completed.includes(id)&&!replaying(state,id),finish(){autoRecord();save();render();}})
    :activityScreen.mountGarden(app.querySelector('.gg'),{
      ...ctx,say:line=>{if(state.voice)narration.play(line);},guessed:!!studentState||!!state.predictions.p10,guess(key){state.predictions.p10=key;},
      // Review the test while its outcome is fresh. The last care gesture is reserved for the finale.
      reviewTest(resume){
        if(studentState||simulatedPlayback||modal.open||state.completed.includes(id))return false;
        showConcept(id,{afterMission:true});
        if(!modal.open)return false;
        modal.addEventListener('close',()=>{
          if(!modal.open&&route===id&&state.drafts[id]===draft&&draft.phase==='design')resume();
        },{once:true});
        return true;
      },
      finish:!studentState&&!state.completed.includes(id)&&activities.every(a=>a.id===id||state.completed.includes(a.id))
        ? finishGarden : null,
    });
}
// 2026-12-24: the magnifier stays where the child left it (it used to jump back to the top left after every look).
function placeLens(scene){
  const lens=scene.querySelector('.observe-lens');if(!lens)return;
  const d=state.drafts.p01,s=scene.getBoundingClientRect();
  if(d.current)lensAt=d.current;
  lensAt??=d.found.at(-1)||[.12,.62];
  const pin=typeof lensAt==='string'&&scene.querySelector(`.hotspot[data-value="${lensAt}"]:not([hidden])`);
  const t=pin&&(pin.querySelector('.observation-target')||pin).getBoundingClientRect();
  if(typeof lensAt==='string'&&!pin){lens.hidden=true;lensPoint=null;return;}
  lens.hidden=false;
  const x=t?t.left+t.width/2-s.left:Math.max(40,Math.min(s.width-40,lensAt[0]*s.width)),y=t?t.top+t.height/2-s.top:Math.max(40,Math.min(s.height-40,lensAt[1]*s.height));
  lens.style.left=`${x}px`;lens.style.top=`${y}px`;
  const from=lensPoint;lensPoint=[s.left+x,s.top+y];
  if(from&&Math.hypot(from[0]-lensPoint[0],from[1]-lensPoint[1])>6&&!state.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    lens.animate([{transform:`translate(${from[0]-lensPoint[0]}px,${from[1]-lensPoint[1]}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.3,1)'});
}
// P01: each magnifier mark sits on the thing itself. The pond picture is the page background (cover, centred),
// so a mark given as a fraction of the picture is worked out for the size the picture is drawn at now.
function placeObservationPins(){
  const scene=app.querySelector('.observe-scene'),page=app.querySelector('.stage-page');if(!scene||!page)return;
  const m=page.getBoundingClientRect(),w=Math.max(m.width,m.height*16/9),h=w*9/16;
  const at=pin=>[m.left+m.width/2+(Number(pin.style.getPropertyValue('--px'))-.5)*w,m.top+m.height/2+(Number(pin.style.getPropertyValue('--py'))-.5)*h];
  // On small screens the scene is a window of its own: the marks keep fixed places inside it.
  if(app.classList.contains('activity-flow')){const spot={plant:[80,36],water:[50,70],sun:[42,20],mushroom:[84,78]};
    scene.querySelectorAll('.hotspot').forEach(pin=>{const [x,y]=spot[pin.dataset.value]||[50,50];pin.hidden=false;pin.style.left=`${x}%`;pin.style.top=`${y}%`;});placeLens(scene);return;}
  // The note opens on the side away from the mark being looked at.
  const now=scene.querySelector('.hotspot[aria-pressed="true"]');
  scene.parentElement.classList.toggle('note-left',!!now&&(at(now)[0]-m.left)/m.width>.58);
  const s=scene.getBoundingClientRect();
  scene.querySelectorAll('.hotspot').forEach(pin=>{
    const [x,y]=at(pin),left=x-s.left,top=Math.max(64,Math.min(s.height-64,y-s.top));
    // A mark under the open note waits until the note closes; one that only touches the edge is kept inside.
    pin.hidden=left<-8||left>s.width+8;
    pin.style.left=`${Math.max(64,Math.min(s.width-64,left))}px`;pin.style.top=`${top}px`;
  });
  placeLens(scene);
}
function routeChanged() {
  clearTimeout(experimentTimer);experimentTimer=undefined;
  playback.running=false;playback.cursor=0;playback.message='';playback.finished=false;
  chainedSource='';
  stopAudio();
  let next=location.hash.slice(1)||'home';
  if(!['home','map',...activities.map(a=>a.id)].includes(next))next='home';
  if(next.startsWith('p')&&!accessible(state,next)){next='map';toast('앞 활동을 마치면 열려. 수업 시연은 설정에서 전체 해금할 수 있어.');history.replaceState(null,'','#map');}
  if(route&&route!==next&&!goingBack){historyRoutes.push(route);if(historyRoutes.length>40)historyRoutes.shift();}
  if(route!==next&&replayKeep?.id===route)leaveReplay();
  if(route!==next){clearTimeout(guideTimer);guideNote=null;failure=undefined;screenRequest?.abort();screenRequest=undefined;extraRequest?.abort();hintOpen=false;hintLevel=0;selectedSpecimen='';selectedRole='';}
  goingBack=false;route=next;
  if(route!=='home'){state.last=route;save();}
  if(route==='map')mapChapter=nextChapter();
  if(route==='p10'){
    const d=state.drafts.p10;
    if(['ending','certificate'].includes(d.phase)&&(!state.completed.includes('p10')||!d.shock||!finalCheck(d).success)){d.phase='design';save();}
  }
  if(route==='p04'&&state.drafts.p04.ran&&state.drafts.p04.step<2&&!state.drafts.p04.restored)playback.running=true;
  render(true);window.scrollTo({top:0,left:0,behavior:'instant'});
}
function syncStageViewport(){
  const w=window.visualViewport?.width||innerWidth,h=window.visualViewport?.height||innerHeight;
  const activity=!!activityView&&!failure&&activities.some(a=>a.id===route);
  const fitsStage=w>=1000&&h>=562;
  app.classList.toggle('activity-shell',activity&&fitsStage);
  app.classList.toggle('activity-flow',activity&&!fitsStage);
  app.style.setProperty('--stage-width',`${w}px`);app.style.setProperty('--stage-height',`${h}px`);app.style.setProperty('--stage-scale',1);
}
for(const event of ['resize','orientationchange'])window.addEventListener(event,syncStageViewport);
window.addEventListener('resize',()=>requestAnimationFrame(placeObservationPins));
window.visualViewport?.addEventListener('resize',syncStageViewport);
matchMedia('(orientation: portrait)').addEventListener?.('change',syncStageViewport);
function stopPlayback(message='',finished=playback.finished){
  clearTimeout(experimentTimer);experimentTimer=undefined;playback.running=false;playback.message=message;playback.finished=finished;
}
function updatePlaybackControls(){
  app.dataset.playing=String(playback.running);app.style.setProperty('--playback-ms',`${activityScreen?.playbackDelay(playback.speed) ?? 1800}ms`);
  const toggle=app.querySelector('[data-action="playback-toggle"]');
  if(toggle){toggle.setAttribute('aria-pressed',String(playback.running));toggle.innerHTML=`${icon(playback.running?'pause':'play')}<span>${playback.running?'직접 해보기':'자동재생'}</span>`;}
  const status=app.querySelector('.playback-status');if(status)status.textContent=playback.message;
}
function scheduleExperiment(){
  clearTimeout(experimentTimer);experimentTimer=undefined;
  // The role experiment always advances on its own; other activities move only in teacher auto-play.
  const p04=state.drafts.p04,autoExperiment=route==='p04'&&p04?.ran&&p04.step<2&&!p04.restored;
  if(!activityScreen||!(playback.running||autoExperiment)||document.hidden||modal.open||app.querySelector('.hint-bubble')||!app.querySelector('.activity-page'))return;
  if(stagePlay?.busy){experimentTimer=setTimeout(scheduleExperiment,300);return;} // what comes next is known when the scene has settled
  const next=activityScreen.playbackStep(route,state.drafts[route],playback.cursor);
  if(next.kind==='pause'){stopPlayback(next.message,true);updatePlaybackControls();return;}
  playback.message=next.message;updatePlaybackControls();
  const expectedRoute=route,draft=state.drafts[route];
  experimentTimer=setTimeout(()=>{
    experimentTimer=undefined;
    if(!(playback.running||autoExperiment)||route!==expectedRoute||state.drafts[route]!==draft||document.hidden||modal.open||app.querySelector('.hint-bubble'))return;
    if(stagePlay?.busy){scheduleExperiment();return;} // the scene is still changing
    playback.cursor++;
    if(next.action==='experiment-advance'){draft.step=Math.min(2,Number(next.value));save();render();return;}
    if(next.action==='time-jump'){
      const input=app.querySelector('#time-range');
      if(input){simulatedPlayback=true;try{input.value=next.value;input.dispatchEvent(new Event('input',{bubbles:true}));}finally{simulatedPlayback=false;}scheduleExperiment();return;}
    }
    const control=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===next.action&&el.dataset.value===next.value&&!el.disabled);
    if(!control){stopPlayback('다음 조작을 직접 골라 줘');updatePlaybackControls();return;}
    simulatedPlayback=true;try{control.click();}finally{simulatedPlayback=false;}
    scheduleExperiment();
  },activityScreen.playbackDelay(playback.speed));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPlayback('일시정지');updatePlaybackControls();}else{syncStageViewport();scheduleExperiment();}});
document.addEventListener('pointerdown',event=>{if(playback.running&&
event.target.closest('button,[data-drag],[data-river-scrub],input,summary')&&!event.target.closest('.playback-controls')){stopPlayback();updatePlaybackControls();}});
function markNextTargets(){
  if(!state.drafts[route])return;
  const guidance=activityView.currentGuidance();
  app.querySelectorAll('.next-target,.next-choice,.next-group,[aria-describedby="next-cue"]').forEach(element=>{
    element.classList.remove('next-target','next-choice','next-group');
    element.removeAttribute('aria-describedby');
  });
  const cue=app.querySelector('.next-cue span');
  if(cue)cue.innerHTML=activityScreen.emphasizeConcept(guidance.text,activityScreen.learningNotes[route].terms);
  showGuideNote();
  const targets=guidance.selector?[...app.querySelectorAll(guidance.selector)].filter(element=>!element.disabled):[];
  targets.forEach(element=>element.setAttribute('aria-describedby','next-cue'));
  // I1: a set of choices shows as one place to press, the frame around them, so no single answer is singled out.
  const frame=guidance.group&&targets.length>1?groupFrame(targets):null;
  if(frame)frame.classList.add('next-target','next-group');else targets.forEach(element=>element.classList.add('next-target'));
  applyThink();
}
function groupFrame(targets){
  let frame=targets[0].parentElement;
  while(frame&&!targets.every(element=>frame.contains(element)))frame=frame.parentElement;
  return frame?.closest('.work-area')?frame:null;
}
installActions();
// p03: a card that came back and is dragged away unread goes back to the tray, picked up, with its note open.
function readCard(id){if(!activityScreen.looked('p03',id))return false;selectedRole=id;return true;}
const interactionHandlers = {app,
  applyDrop(kind,item,group,point){
    const d=state.drafts[route];if(!d)return;
    if(kind==='rd'||kind==='gg'){stagePlay?.drop(item,group,point);return;}
    if(kind==='classify'&&route==='p02'&&item==='seawater'&&['living','nonliving'].includes(group)){if(!placeTransfer(d,group))return;autoRecord();save();render();return;}
    if(kind==='role'&&route==='p03'&&item==='mold'&&roles.some(r=>r.id===group)){if(!placeRoleTransfer(d,group))return;autoRecord();save();render();return;}
    if(kind==='classify'&&route==='p02'&&specimens.some(s=>s.id===item)&&['living','nonliving'].includes(group)){d.groups[item]=group;selectedSpecimen='';checkSort(d);}
    else if(kind==='role'&&route==='p03'&&roleCards.some(c=>c.id===item)&&roles.some(r=>r.id===group)){if(!readCard(item)){d.roles[item]=group;selectedRole='';checkRoles(d);}}
    else if(kind==='cause'&&route==='p07'){if(!placeCause(d,item,group))return;checkCause(d);}
    else if(kind==='stamp'&&route==='p03'&&roles.some(r=>r.id===item)&&roleCards.some(c=>c.id===group)){if(!readCard(group)){d.roles[group]=item;selectedRole=activityScreen.nextUnplaced(roleCards,d.roles,'p03');checkRoles(d);}}
    else if(kind==='pull'&&route==='p04'&&!d.ran&&roles.some(r=>r.id===item)){d.removed=item;d.restored=false;d.step=0;d.answer='';d.prediction='';}
    else return;
    if(kind!=='cause')playSound('connect');autoRecord();save();render();
  },
  connectDrop(from,to){
    const d=state.drafts[route];if(!d||route!=='p05')return;
    d.selected=from;chainedSource='';connect(d,to);autoRecord();save();render();
  },
  // The magnifier was put down (or tapped) at this point: look at the nearest mark in reach, else just leave it there.
  onLens(x,y,moved){
    const d=state.drafts.p01,scene=app.querySelector('.observe-scene');if(route!=='p01'||!scene||Date.now()-lensTime<350)return;
    lensTime=Date.now();
    const near=[...scene.querySelectorAll('.hotspot:not([hidden])')].map(pin=>{const r=(pin.querySelector('.observation-target')||pin).getBoundingClientRect();
      return[Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y),pin.dataset.value];}).sort((a,b)=>a[0]-b[0])[0];
    if(near&&near[0]<110){if(moved)lensPoint=[x,y];d.current=!moved&&d.current===near[1]?'':near[1];playSound(d.current?'discover':'pick');autoRecord();save();render();return;}
    if(!moved)return;
    lensPoint=null;if(d.current){d.current='';save();render();}
    const open=app.querySelector('.observe-scene'),s=open.getBoundingClientRect();
    lensAt=[(x-s.left)/s.width,(y-s.top)/s.height];lensPoint=null;placeLens(open);
  },
  onScrub(x,scene){
    if(route!=='p08'||!scene.isConnected)return;const rect=scene.getBoundingClientRect(),input=document.querySelector('#time-range');
    input.value=Math.round(Math.max(0,Math.min(100,(x-rect.left)/rect.width*100)));input.dispatchEvent(new Event('input',{bubbles:true}));
  }
};
modal.addEventListener('close',()=>{narration.stop();modalVoiceCleanup();modalVoiceCleanup=()=>{};modalMediaCleanup();modalMediaCleanup=()=>{};hintOpen=false;
app.querySelector('[data-action="hint"]')?.setAttribute('aria-expanded','false');modal.querySelector('video')?.pause();filmOpen(false);mediaPriority(false);scheduleExperiment();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&app.querySelector('.hint-bubble')){e.preventDefault();if(!closeMapBubble())closeHint();}});
// B1(2026-11-22): 설정 창은 아래 「닫기」와 Esc로만 닫는다. 다른 창은 바깥을 눌러 닫는 방식 그대로.
modal.addEventListener('click',e=>{if(e.target===modal&&!isBounce(e)&&!modal.querySelector('[data-science-settings]')){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();}});
window.addEventListener('hashchange',()=>{if(modal.open)closeModal();routeChanged();});
// Browsers allow music only after a gesture, so the main theme starts on the first tap or key.
for(const type of ['pointerdown','keydown'])document.addEventListener(type,startMusic,{once:true});
// Opening a link or reloading on the map or an activity still lets browser Back walk up inside the app
// (activity → map → title) instead of leaving. Seeded once per tab so reloads do not stack entries;
// from the title screen Back leaves as usual. A locked activity is replaced by the map in routeChanged.
function seedBackHistory(){
  let first=false;try{first=!sessionStorage.getItem('life-web-map:history');sessionStorage.setItem('life-web-map:history','1');}catch{/* no session storage: leave history alone */}
  const start=location.hash.slice(1),path=location.pathname+location.search;
  if(!first||!['map',...activities.map(a=>a.id)].includes(start))return;
  history.replaceState(null,'',path+'#home');
  if(start==='map'||accessible(state,start))history.pushState(null,'',path+'#map');
  if(start!=='map')history.pushState(null,'',path+'#'+start);
}
seedBackHistory();
const showIntroOnEntry=location.hash==='#map'&&!hasRecord()&&!storySeen('intro');
routeChanged();
if(showIntroOnEntry)showStory('intro');
// Offline cache for classroom Wi-Fi drops; skipped on local dev unless ?sw is added (same as 11 sound).
if('serviceWorker' in navigator&&location.protocol!=='file:'&&(!['localhost','127.0.0.1','[::1]'].includes(location.hostname)||new URLSearchParams(location.search).has('sw'))){
  const register=()=>navigator.serviceWorker.register('/sw.js').catch(()=>{});
  if(document.readyState==='complete')register();else addEventListener('load',register,{once:true});
}
if(loadWarning)toast(loadWarning,true);
