// P06 arcade run (2026-12-22): the explorer's cat runs as a bit of nutrient from the plants to the snake.
// The rule of the run is the food-web rule itself: a step only lands on an organism that eats the one just left
// (an arrow of the model), and a removed organism leaves a gap. So the chain A always breaks where 메뚜기 is gone,
// while the web B can be crossed by switching to the other branch. No timer, no score loss: a fall restarts the run.
// The result is computed from the same edges the panels draw (chainEdges / foodEdges), never from the physics.
import { chainEdges, foodEdges, organisms } from './data.js';

export const runLines = {
  intro: '양분이 되어 뱀까지 달려 봐! 위아래 단추로 먹이 길을 골라.',
  removed: '앗, 이 생물이 사라져서 먹이 길이 끊겼어!',
  missing: '여기에는 이어진 먹이 길이 없어.',
  noEdge: '이 둘은 먹고 먹히는 사이가 아니야. 다른 길을 찾아봐.',
  chainEnd: 'A에서는 뱀까지 갈 수 없었어. 이번엔 B를 달려 봐!',
  goal: '뱀까지 양분이 이어졌어! 다른 먹이 길이 있었네.',
};
// Columns of the course: x (% of the course), and the organism in each lane. Columns 0 and 3 fill both lanes.
const COLS = [12, 37, 62, 87];
const LANES = { top: 30, bottom: 70, mid: 52 };
export const courses = {
  A: { title: 'A 한 갈래 먹이사슬', edges: chainEdges, cols: [{ mid: 'plants' }, { top: 'grasshopper' }, { top: 'frog' }, { mid: 'snake' }] },
  B: { title: 'B 여러 갈래 먹이그물', edges: foodEdges, cols: [{ mid: 'plants' }, { top: 'grasshopper', bottom: 'caterpillar' }, { top: 'frog', bottom: 'sparrow' }, { mid: 'snake' }] },
};
// One step of the run: from the organism just left into column c along a lane. Pure, so it is tested without a screen.
export function stepInto(course, c, lane, from, removed) {
  const col = courses[course].cols[c], to = col.mid || col[lane];
  if (!to) return { ok: false, why: 'missing' };
  if (to === removed) return { ok: false, why: 'removed', to };
  if (!courses[course].edges.includes(`${from}>${to}`)) return { ok: false, why: 'noEdge', to };
  return { ok: true, to };
}

const name = id => organisms.find(o => o.id === id)?.name || id;
const art = id => `<img src="./assets/learning-v2/${id}.webp" alt="" width="96" height="96" draggable="false">`;

export function mountNutrientRun({ removed, reduced = false, say = () => {}, sound = () => {}, onDone }) {
  const doc = document, layer = doc.createElement('div');
  layer.className = 'nutrient-run-layer';
  layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', '양분 달리기');
  layer.innerHTML = `<div class="nr-panel"><header class="nr-head"><b class="nr-title"></b><span class="nr-bag" aria-live="polite"></span></header>
<div class="nr-course" role="application" aria-label="달리기 길. 위쪽을 누르면 위 길, 아래쪽을 누르면 아래 길"><div class="nr-plats"></div><div class="nr-runner" aria-hidden="true"><i></i></div></div>
<p class="nr-say" role="status"></p><div class="nr-controls"><button type="button" class="nr-lane" data-lane="top" aria-label="위 길로">▲<span>위 길</span></button>
<div class="nr-actions"></div><button type="button" class="nr-lane" data-lane="bottom" aria-label="아래 길로">▼<span>아래 길</span></button></div></div>`;
  doc.body.append(layer);
  const $ = s => layer.querySelector(s), runner = $('.nr-runner'), course = $('.nr-course');
  let id = 'A', lane = 'top', x = 4, last = 'plants', next = 1, bag = 0, state = 'ready', raf = 0, t0 = 0, y = LANES.mid;
  const result = { A: null, B: null };
  const tell = (key, extra = '') => { $('.nr-say').textContent = (extra ? extra + ' ' : '') + runLines[key]; say(key); };
  const actions = list => { $('.nr-actions').innerHTML = list.map(([label, act, main]) => `<button type="button" class="button ${main ? 'primary' : 'secondary'}" data-nr="${act}">${label}</button>`).join(''); };
  function draw() {
    const c = courses[id];
    $('.nr-title').textContent = `양분 달리기 · ${c.title}`;
    $('.nr-bag').textContent = `양분 ${bag}`;
    $('.nr-plats').innerHTML = c.cols.map((col, i) => Object.entries(col).map(([ln, org]) => `<span class="nr-plat ${org === removed ? 'gone' : ''}" data-col="${i}" style="left:${COLS[i]}%;top:${LANES[ln]}%">\
${art(org)}<small>${org === removed ? '× ' : ''}${name(org)}</small></span>`).join('')).join('') +
      c.cols.slice(0, -1).map((_, i) => `<i class="nr-arrow" style="left:${(COLS[i] + COLS[i + 1]) / 2}%"></i>`).join('');
  }
  function place() {
    const near = x < COLS[0] + 8 || x > COLS[3] - 8;
    const want = near ? LANES.mid : LANES[lane];
    y += (want - y) * (reduced ? 1 : 0.18);
    runner.style.left = `${x}%`; runner.style.top = `${y}%`;
  }
  function frame(now) {
    if (state !== 'running') return;
    const dt = Math.min(50, now - (t0 || now)); t0 = now;
    x += dt * 0.0105; // about 8 s from start to the snake
    if (next < COLS.length && x >= COLS[next]) {
      const s = stepInto(id, next, lane, last, removed);
      if (!s.ok) return fall(s);
      last = s.to; next += 1; bag += 1; sound('pick');
      runner.classList.remove('gulp'); void runner.offsetWidth; runner.classList.add('gulp');
      $('.nr-bag').textContent = `양분 ${bag}`;
      if (last === 'snake') return finish(true);
    }
    place(); raf = requestAnimationFrame(frame);
  }
  function start() {
    x = 4; last = 'plants'; next = 1; bag = 0; lane = 'top'; y = LANES.mid; t0 = 0; state = 'running';
    runner.classList.remove('fell', 'won'); draw(); place(); actions([]); $('.nr-say').textContent = '';
    sound('experiment'); raf = requestAnimationFrame(frame);
  }
  function fall(s) {
    state = 'stopped'; runner.classList.add('fell'); place(); sound('error');
    tell(s.why, s.to ? `${name(s.to)}:` : '');
    // The chain has no other branch, so its run ends there; the web asks for another try.
    if (id === 'A') { result.A = false; setTimeout(() => { if (!layer.isConnected) return; tell('chainEnd'); actions([['A 다시 달리기', 'again'], ['B 그물 달리기 →', 'B', true]]); }, reduced ? 0 : 1400); }
    else actions([['다시 달리기', 'again', true]]);
  }
  function finish(won) {
    state = 'stopped'; result[id] = won; runner.classList.add('won'); place(); sound('discover');
    if (id === 'A') { tell('goal'); actions([['B 그물 달리기 →', 'B', true]]); return; }
    tell('goal'); actions([['확인 끝', 'done', true]]);
  }
  function setLane(next) { if (state !== 'running' && state !== 'ready') return; lane = next; layer.querySelectorAll('.nr-lane').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lane === lane))); }
  function close(done) { cancelAnimationFrame(raf); state = 'closed'; layer.remove(); doc.removeEventListener('keydown', key); if (done) onDone?.({ ...result }); }
  const key = e => { if (e.key === 'ArrowUp') setLane('top'); else if (e.key === 'ArrowDown') setLane('bottom'); else if (e.key === 'Escape') close(false); };
  doc.addEventListener('keydown', key);
  layer.addEventListener('pointerdown', e => {
    const b = e.target.closest('.nr-lane');
    if (b) { e.preventDefault(); setLane(b.dataset.lane); return; }
    if (e.target.closest('.nr-course')) { const r = course.getBoundingClientRect(); setLane(e.clientY < r.top + r.height / 2 ? 'top' : 'bottom'); }
  });
  layer.addEventListener('click', e => {
    const act = e.target.closest('[data-nr]')?.dataset.nr;
    if (!act) return;
    if (act === 'again') start();
    else if (act === 'B') { id = 'B'; start(); }
    else if (act === 'go') start();
    else if (act === 'done') close(true);
  });
  draw(); place(); setLane('top');
  tell('intro'); actions([['달리기 시작', 'go', true]]);
  layer.querySelector('[data-nr="go"]').focus({ preventScroll: true });
  return { close: () => close(false) };
}
