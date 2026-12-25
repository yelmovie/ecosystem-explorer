// P07 손전등 수사 (2026-12-24) [4과14-03]: the waterside at dusk. A living thing is missing; the child lights the scene,
// first finds how its place changed, then what people did there, and the film plays the three photos forward.
// The verdicts come from causes (index 0 of each kind is the clue's own answer), never from the picture.
import { causes } from './data.js';
import { causeArt } from './visuals.js';
import { openMini } from './mini-game.js';
import { reads } from './progress.js';

export const torchLines = {
  fish: '물고기가 줄었어! 물이 어떻게 달라졌는지 비춰 봐.',
  fishWhy: '찾았다! 물이 왜 흐려졌을까?',
  fishWrong: '이건 숲에서 생긴 일이야. 물고기가 사는 물가를 비춰 봐.',
  fishGoal: '사람이 흘려보낸 오염 물질에 물이 흐려져서 물고기가 줄었어!',
  bird: '새가 줄었어! 새가 살던 숲이 어떻게 달라졌는지 비춰 봐.',
  birdWhy: '찾았다! 숨을 곳이 왜 줄었을까?',
  birdWrong: '이건 물에서 생긴 일이야. 새가 살던 숲을 비춰 봐.',
  birdGoal: '사람이 나무를 베어 내서 숨을 곳이 줄고 새도 줄었어!',
  order: '좋은 단서야! 그런데 달라진 곳부터 찾아보자.',
};
// x, y: where the thing sits in river-neglect.webp (percent of the picture). card: the cause card its photo stands for.
export const clues = [
  { id: 'drain', name: '배수구', card: '오염 물질 흘려보내기', x: 17.5, y: 45 },
  { id: 'water', name: '흐린 물', card: '물의 오염', x: 42, y: 62 },
  { id: 'hill', name: '맨땅', card: '서식처 감소', x: 75, y: 46 },
  { id: 'stump', name: '그루터기', card: '나무 베어 내기', x: 92, y: 38 },
];
const scenes = [{ key: 'fish', end: [60, 64] }, { key: 'bird', end: [58, 34] }]; // end: where the missing animal lived
const steps = ['change', 'action']; // backward from the effect
export function judgeClue(row, step, id) {
  const c = causes[row], { card } = clues.find(v => v.id === id);
  if (c[steps[step]][0] === card) return 'ok';
  if (c.change[0] === card) return 'found'; // its photo is already on the film
  return c.action[0] === card ? 'order' : 'wrong';
}
// The picture box inside a w×h stage: it covers the stage, but never so large that a clue leaves the screen.
export function pictureBox(w, h, reserved = 0) {
  const width = Math.min(Math.max(w, h * 16 / 9), w / .9), height = width * 9 / 16, space = h - height;
  return { width, height, left: w - width, top: space > 0 ? Math.min(space, reserved + Math.max(0, space - reserved) * .4) : space * .5 };
}

export const torchSvg = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M4 8h22l16 9v26l-16 9H4z" fill="#ffcf4a" stroke="#17324a" stroke-width="5" stroke-linejoin="round"/><path d="M4 8v44" stroke="#fff8d6" stroke-width="7" stroke-linecap="round"/>
<rect x="42" y="17" width="72" height="26" rx="8" fill="#e2562f" stroke="#17324a" stroke-width="5"/><rect x="58" y="24" width="18" height="11" rx="5" fill="#fff1c4" stroke="#17324a" stroke-width="3"/><path d="M88 19v22M97 19v22" stroke="#9c3215" stroke-width="4"/></svg>`;

const cameraSvg = '<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M9 4l2-3h6l2 3h6a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#17493a"/><circle cx="14" cy="12" r="5.5" fill="#ffd75e"/></svg>';

export function mountTorch({ row, reduced = false, say, sound = () => {}, onDone = () => {} }) {
  const c = causes[row], { key, end } = scenes[row];
  const game = openMini({ title: '손전등 수사', cls: 'torch', prefix: 'torch-p07', lines: torchLines, reduced, say, sound,
    onClose: () => { resized.disconnect(); if (solved) onDone(); } });
  const { stage, layer, still, later } = game, taken = new Set();
  const mark = `p07:torch:${row}`; // kept outside this game (`reads`), so closing it and opening it again does not skip the look
  let step = 0, busy = false, solved = false, box, light = { x: 0, y: 0 }, litAtPress = '';
  const frame = (k, label, text) => `<li data-frame="${k}" class="${text ? 'full' : ''}"><span class="torch-photo">${text ? causeArt(text) : '?'}</span><b>${text || label}</b></li>`;
  stage.innerHTML = `<div class="torch-back"></div><img class="torch-scene" src="./assets/learning-v2/river-neglect.webp" alt="" draggable="false">
<svg class="torch-trail" aria-hidden="true"><path pathLength="1"/></svg><div class="torch-night"></div>
<div class="torch-beam" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 137 % 360}deg;--r:${18 + i * 29 % 70}%;--d:${-i * .7}s"></i>`).join('')}${torchSvg}</div>
${clues.map(v => `<button type="button" class="torch-clue" data-clue="${v.id}" aria-label="${v.name} 사진 찍기"><i class="torch-glint" style="--d:${-v.x / 12}s"></i><span>${cameraSvg}${v.name}</span></button>`).join('')}
<button type="button" class="torch-end" aria-label="${key === 'fish' ? '물고기가' : '새가'} 살던 곳 다시 보기" disabled>${causeArt(c.impact[0])}<b>여기를 눌러 봐</b></button><ol class="torch-film" aria-label="사건 필름">${frame('action', '사람이 한 일')}${frame('change', '달라진 환경')}${frame('impact', '생물', c.impact[0])}</ol><i class="torch-flash"></i>`;
  const $ = s => stage.querySelector(s), film = k => $(`[data-frame="${k}"]`), spot = id => $(`[data-clue="${id}"]`);
  const at = (x, y) => [box.left + box.width * x / 100, box.top + box.height * y / 100];

  function shine(x, y) {
    light = { x, y };
    stage.style.setProperty('--x', `${x}px`); stage.style.setProperty('--y', `${y}px`);
    // the hand holds the torch from below the middle of the screen, so the torch itself never leaves it
    stage.style.setProperty('--turn', `${Math.atan2(stage.clientHeight * 1.25 - y, stage.clientWidth / 2 - x)}rad`);
    const reach = $('.torch-beam').offsetWidth * .4;
    for (const v of clues) { const [cx, cy] = at(v.x, v.y); spot(v.id).classList.toggle('lit', Math.hypot(cx - x, cy - y) < reach); }
  }
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight, f = $('.torch-film'), old = box;
    box = pictureBox(w, h, f.offsetTop + f.offsetHeight);
    Object.assign($('.torch-scene').style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    const put = (el, x, y) => { const [px, py] = at(x, y); el.style.left = `${px}px`; el.style.top = `${py}px`; };
    clues.forEach(v => put(spot(v.id), v.x, v.y)); put($('.torch-end'), ...end);
    if (old) shine(box.left + (light.x - old.left) / old.width * box.width, box.top + (light.y - old.top) / old.height * box.height);
    else shine(w / 2, box.top + box.height * .5);
    trail();
  }
  function trail() {
    const p = [...['action', 'change'].map(k => clues.find(v => v.card === c[k][0])).map(v => at(v.x, v.y)), at(...end)], ring = spot('water').offsetWidth / 2;
    // each arc runs from ring to ring, so nothing is drawn over the things themselves
    const arc = ([ax, ay], [bx, by]) => { const d = Math.hypot(bx - ax, by - ay), u = (bx - ax) / d * ring, v = (by - ay) / d * ring;
      return `M${ax + u} ${ay + v} Q${(ax + bx) / 2} ${Math.min(ay, by) - ring * .3} ${bx - u} ${by - v}`; };
    $('.torch-trail path').setAttribute('d', arc(p[0], p[1]) + arc(p[1], p[2]));
  }
  // The photo is taken at the clue; a right one flies to its frame, a wrong one shakes and drops.
  function photo(v, to) {
    const el = document.createElement('span'), w = stage.clientWidth, [px, y] = at(v.x, v.y);
    el.className = 'torch-photo torch-shot'; el.innerHTML = causeArt(v.card); stage.append(el);
    const half = el.offsetWidth / 2 + 14, x = Math.min(w - half, Math.max(half, px)); el.style.left = `${x}px`; el.style.top = `${y}px`;
    const s = stage.getBoundingClientRect(), r = to?.querySelector('.torch-photo').getBoundingClientRect(), base = 'translate(-50%,-50%)';
    const move = r ? [{ transform: `${base} scale(.4)` }, { transform: `${base} scale(1.15) rotate(-4deg)`, offset: .3 }, { transform: `${base} scale(1.1)`, offset: .5 },
      { transform: `translate(calc(-50% + ${r.left + r.width / 2 - s.left - x}px),calc(-50% + ${r.top + r.height / 2 - s.top - y}px)) scale(${r.width / el.offsetWidth})` }]
      : [{ transform: `${base} scale(.4)` }, { transform: base, offset: .22 }, ...[-9, 9, -7, 7].map((d, i) => ({ transform: `${base} rotate(${d}deg)`, offset: .34 + i * .09 })), { transform: base, opacity: 1, offset: .72 }, { transform: `translate(-50%,120%) rotate(24deg)`, opacity: 0 }];
    return el.animate(move, { duration: still ? 1 : 1100, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => el.remove());
  }
  function shoot(id) {
    if (busy || solved || taken.has(id)) return;
    if (reads.has(mark)) { const el = $('.torch-end'); el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); return; }
    const v = clues.find(x => x.id === id), why = judgeClue(row, step, id);
    busy = true; sound('pick');
    if (!still) $('.torch-flash').animate([{ opacity: .9 }, { opacity: 0 }], { duration: 320 });
    if (why !== 'ok') {
      sound('error'); game.tell(why === 'order' ? 'order' : `${key}Wrong`, { after: 350, tag: `${v.name}${why === 'order' ? '!' : '?'}` });
      photo(v).then(() => { busy = false; });
      // 2026-12-26: no other photo before the place of the missing animal has been looked at again.
      reads.add(mark); askLook();
      return;
    }
    const k = steps[step], slot = film(k);
    taken.add(id); spot(id).classList.add('taken');
    photo(v, slot).then(() => {
      if (!layer.isConnected) return;
      slot.outerHTML = frame(k, '', v.card); sound('connect'); busy = false; step += 1; game.count(`단서 ${step}/2`);
      const r = film(k).getBoundingClientRect(); game.burst(r.left + r.width / 2, r.top + r.height / 2);
      if (step < steps.length) { game.tell(`${key}Why`, { after: 350 }); film('action').classList.add('next'); } else dawn();
    });
  }
  // The place of the missing animal says once more what is being looked for (the line of this step, already recorded).
  function askLook() { $('.torch-end').disabled = false; stage.classList.add('look'); }
  function lookAgain(keyboard) {
    reads.delete(mark); stage.classList.remove('look'); sound('discover'); game.tell(step ? `${key}Why` : key, { after: 350 });
    if (keyboard) stage.querySelector('.torch-clue:not(.taken)').focus();
    $('.torch-end').disabled = true;
  }
  // Day breaks and the film plays forward: what people did → the changed place → the living thing.
  function dawn() {
    solved = true; stage.classList.add('dawn');
    clues.forEach(v => { spot(v.id).disabled = true; });
    const places = [spot(clues.find(v => v.card === c.action[0]).id), spot(clues.find(v => v.card === c.change[0]).id), $('.torch-end')], beat = still ? 0 : 1000;
    ['action', 'change', 'impact'].forEach((k, i) => later(() => { film(k).classList.add('play'); places[i].classList.add('pulse'); sound('connect'); }, beat * (i + 1)));
    later(() => {
      sound('discover'); game.tell(`${key}Goal`, { after: 350 });
      const go = document.createElement('button'); go.type = 'button'; go.className = 'mini-go torch-done'; go.textContent = '사건 해결!';
      go.addEventListener('click', game.close); stage.append(go); go.focus({ preventScroll: true });
      const r = go.getBoundingClientRect(); game.burst(r.left + r.width / 2, r.top, 18);
    }, beat * 4);
  }
  const point = e => { const s = stage.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; };
  stage.addEventListener('pointerdown', e => {
    if (solved || game.early(e)) return;
    litAtPress = e.target.closest('.torch-clue.lit')?.dataset.clue || ''; shine(...point(e));
  });
  stage.addEventListener('pointermove', e => { if (!solved && (e.pointerType === 'mouse' || e.buttons)) shine(...point(e)); });
  stage.addEventListener('focusin', e => { const v = clues.find(x => x.id === e.target.dataset.clue); if (v && !solved && e.target.matches(':focus-visible')) shine(...at(v.x, v.y)); });
  stage.addEventListener('click', e => { // a clue still in the dark is only lit by its first tap
    if (reads.has(mark) && e.target.closest('.torch-end')) { lookAgain(!e.detail); return; }
    const id = e.target.closest('.torch-clue')?.dataset.clue;
    if (id && !game.early(e) && (!e.detail || id === litAtPress)) shoot(id);
  });
  const resized = new ResizeObserver(fit); resized.observe(stage);
  if (reads.has(mark)) askLook();
  fit(); film('change').classList.add('next'); game.count('단서 0/2'); game.tell(key, { after: 350 });
  stage.tabIndex = -1; stage.focus({ preventScroll: true });
  return { close: game.close };
}
