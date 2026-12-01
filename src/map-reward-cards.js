import { createRewardCards } from './reward-cards.js';
import { chapters } from './data.js';

// One achievement card per map villain, in chapter order. A villain's id is its chapter index '0'–'4'
// (map.js encounterStage(i, i, …)), so the saved hit record state.mapHits is the only source of ownership.
const TITLES = ['생태계 관찰 탐험가', '생물 역할 탐구 박사', '먹이그물 연결 달인', '환경 변화 추적 탐정', '생명의 그물 수호자'];
const base = './assets/reward-cards/';
export const REWARD_CARDS = chapters.map((chapter, index) => {
  const id = String(index), file = `${index + 1}-${id}.webp`;
  return { id, title: TITLES[index], stage: chapter.place, art: `${base}card-${file}`, thumb: `${base}thumb-${file}` };
});
const HITS = 3;
// A card is owned once its villain has taken all three hits. Nothing extra is saved.
export const ownedRewardCards = hits => REWARD_CARDS.map(({ id }) => hits?.[id] === HITS);
// Card indexes won by this save patch: only the hit that takes a villain from under three to three.
export const newRewardCards = (before, patch) => REWARD_CARDS.flatMap(({ id }, index) => before?.[id] !== HITS && patch?.[id] === HITS ? [index] : []);

// Animals shown in the guide book, each with the chapter whose restoration brings it back to the map (map-web.js CRITTERS).
const RETURNED = [['frog', '개구리', 0, './assets/learning-v2/frog.webp'], ['dragonfly', '잠자리', 0], ['butterfly', '나비', 1], ['fish', '물고기', 2], ['squirrel', '다람쥐', 2], ['heron', '왜가리', 3]];
let restored = [], openRecord = () => {};
// app.js hands over the opener of the achievement record shown in the guide book.
export function bindAchievementOpen(open) { openRecord = open; }
// app.js tells the book which places are restored (chapterDone); nothing is saved for it.
export function guideRestored(list) { restored = list; }
// The guide book's left page: what the book is, five drawn leaves for the count, the animals that have come back,
// and the plaza decoration it unlocks.
const leaf = on => `<img src="./assets/map-web/leaf-green.webp" class="${on ? 'on' : ''}" alt="" draggable="false">`;
function guideCover(layer, owned) {
  const count = owned.filter(Boolean).length, total = owned.length, complete = count === total;
  const cover = document.createElement('div');
  cover.className = 'rc-book-cover';
  cover.innerHTML = `<p>지도에서 악당을 물리치고 모은 생명의 그물 기록이에요.</p><div class="rc-book-leaves" role="img" aria-label="${total}장 중 ${count}장">${owned.map(leaf).join('')}</div>`
    + `<div class="rc-book-critters"><strong>돌아온 생물</strong><ul>${RETURNED.map(([id, name, zone, src]) => `<li class="${restored[zone] ? 'on' : ''}"><img src="${src || `./assets/map-web/${id}.webp`}" alt="" draggable="false"><span>${restored[zone] ? name : '?'}</span></li>`).join('')}</ul></div>`
    + `<p class="rc-book-reward${complete ? ' is-complete' : ''}"><img src="./assets/map-web/pedestal.webp" alt="" draggable="false">${complete ? '도감 완성! 광장 옆에 황금 잎 쉼터가 생겼어요.' : '다 모으면 지도 광장에 기념 장식이 생겨요.'}</p>`;
  // 2026-12-01: the student's achievement record opens from the book (app.js showAchievement).
  const record = document.createElement('button');
  record.type = 'button'; record.className = 'button secondary rc-book-record';
  record.innerHTML = '<img src="./assets/achievement/badge-solo.webp" alt="" draggable="false">나의 성취 기록';
  record.addEventListener('click', () => { layer.querySelector('[data-album-close]')?.click(); openRecord(); });
  cover.append(record);
  layer.querySelector('.rc-album-head')?.after(cover);
  const row = layer.querySelector('.rc-album-row');
  [...(row?.children || [])].forEach((cell, i) => {
    cell.style.setProperty('--k', i);
    if (!cell.classList.contains('rc-locked')) return;
    const shade = document.createElement('img');
    shade.className = 'rc-book-shadow'; shade.src = REWARD_CARDS[i].thumb; shade.alt = ''; shade.draggable = false;
    cell.prepend(shade);
  });
}

let cue = () => {};
// app.js hands over the card cue of audio.js, so the cards follow the sound switch and the effects volume.
export function bindRewardSound(play) { cue = play; }

// Built on first use: tests load this module without a browser.
let instance;
function rewards() {
  return instance ??= createRewardCards({
    setName: '생명의 그물 지도 성취 카드',
    cards: REWARD_CARDS,
    theme: { accent: '#f2c14e', accent2: '#175c47', glow: '#ffe48f', ink: '#203f34' },
    particles: ['leaf', 'petal', 'drop', 'spark'],
    colors: ['#f2c14e', '#5d9d69', '#4b9aab', '#a386b8', '#dbe9b5', '#ffffff'],
    // The leaf of the app's brand mark (app.js icon('leaf')).
    emblem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C-1 7 9 2 21 3c1 12-5 20-16 16Zm0 0L16 8"/></svg>',
    sound: name => cue(name),
    inertRoot: () => document.querySelector('#app'),
    // 2026-11-30: the album opens as a guide book; the left page shows the count and the plaza decoration it unlocks.
    albumTitle: '생물 도감',
    albumClass: 'rc-book',
    onAlbumOpen: guideCover,
  });
}

// Cards won but not in their slot yet: index → the time its villain's exit has played and the card may open.
const pending = new Map();
// A card on its way stays empty in the header until it lands, even if the header is redrawn in between.
const shown = hits => ownedRewardCards(hits).map((owned, index) => owned && !pending.has(index));
export const rewardSlotsHtml = hits => rewards().slotsHtml(shown(hits));
// The card's turn: from the end of the villain's exit until the card sits in its slot. map.js adds it to the
// villains' blocked() so the all-villains finale waits for the card even when a dialog has delayed it.
// It reads the clock, not a timer, so a late timer can never let the finale through first.
export function rewardCardTurn(now = performance.now()) {
  for (const at of pending.values()) if (now >= at) return true;
  return false;
}
// Opens the cards won by a villain save (map.js onSave) once the exit has played: 760 ms, 520 ms with reduced motion.
// hits() is the live hit record. stage() says what the learner sees: 'open' the map, 'wait' a dialog covers it
// (the card waits for it to close), 'gone' they left the map (the slot is simply filled on the next visit).
// speaking() says whether a voice (the villain's parting line) is playing: the card waits until it has been quiet
// for 300 ms, at most 7 s after the hit. Without a voice (none, or effects off) the card keeps its 760 ms.
// The waiting card stays pending, so rewardCardTurn() still holds the map finale until it sits in its slot.
const QUIET = 300, PATIENCE = 7000;
export function awardRewardCards(before, patch, { hits, stage, speaking = () => false, settled = () => {} }) {
  const won = newRewardCards(before, patch);
  if (!won.length) return;
  const calm = globalThis.document?.documentElement.classList.contains('reduced-motion')
    || typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const index of won) {
    const delay = calm ? 520 : 760;
    const won = performance.now();
    let quietSince = 0;
    pending.set(index, won + delay);
    const show = () => {
      const now = stage();
      if (now === 'gone' || !ownedRewardCards(hits())[index]) { pending.delete(index); return; }
      if (now === 'wait') { setTimeout(show, 300); return; }
      const t = performance.now();
      if (speaking()) quietSince = 0; else quietSince ||= t;
      if (t - won < PATIENCE && (speaking() || quietSince && t - quietSince < QUIET && t - won > delay + 50)) { setTimeout(show, 100); return; }
      // The card flies in from the villain while its spot is still on screen.
      const foe = document.querySelector(`.map-encounter-foe[data-encounter="${REWARD_CARDS[index].id}"]`);
      const spot = foe?.getClientRects().length ? foe.getBoundingClientRect() : null;
      rewards().reveal(index, spot ? { x: spot.left, y: spot.top - 28 } : undefined, ownedRewardCards(hits())).finally(() => { pending.delete(index); settled(); });
    };
    setTimeout(show, delay);
  }
}
