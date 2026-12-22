// Arcade runs (2026-12-22, round 2): the explorer's cat runs right along a forest path and the player switches between
// the upper and lower lane (big ▲▼ buttons, or tapping the upper/lower half of the path). In every run the concept is
// the rule of the path: a step only lands where the science says it can. No timer, no score loss: a fall restarts.
//  · p02 분류 달리기 [4과14-01]: carry each found thing into the 생물 gate (up) or the 비생물 gate (down).
//  · p06 양분 달리기 [4과14-02]: run as nutrient from the plants to the snake. A step lands only on an organism that eats
//    the one just left (an arrow of the model); a removed organism leaves a gap. Chain A always breaks, web B does not.
//  · p07 원인 추적 달리기 [4과14-03]: from a clue, run 사람의 행동 → 환경 변화 → 생물의 영향 only over the cards the clue joins.
// The verdicts come from the same data the boards use (specimens, chainEdges/foodEdges, causes), never from the physics.
import { causes, chainEdges, foodEdges, organisms, specimens } from './data.js';
import { causeArt, specimenArt } from './visuals.js';

export const runLines = {
  intro: '양분이 되어 뱀까지 달려 봐! 위아래 단추로 먹이 길을 골라.',
  removed: '앗, 이 생물이 사라져서 먹이 길이 끊겼어!',
  missing: '여기에는 이어진 먹이 길이 없어.',
  noEdge: '이 둘은 먹고 먹히는 사이가 아니야. 다른 길을 찾아봐.',
  chainEnd: 'A에서는 뱀까지 갈 수 없었어. 이번엔 B를 달려 봐!',
  goal: '뱀까지 양분이 이어졌어! 다른 먹이 길이 있었네.',
};
export const sortLines = {
  intro: '생물은 위 문, 비생물은 아래 문! 달리면서 나눠 봐.',
  toNonliving: '이건 스스로 자라고 양분이 필요해. 생물 문으로 가 봐.',
  toLiving: '이건 스스로 자라거나 양분을 얻지 않아. 비생물 문으로 가 봐.',
  sea: '바닷물 자체를 나누는 거야. 그 안에 사는 생물과 구분해 봐.',
  goal: '모두 나눴어! 같은 기준으로 바닷물까지 나눴네.',
};
export const causeLines = {
  intro: '단서를 읽고, 단서와 이어지는 카드 길로만 달려 봐!',
  wrong: '이 카드는 단서와 이어지지 않아. 단서의 낱말을 다시 봐.',
  goal: '사람의 행동부터 생물의 영향까지 이어졌어!',
};

const LANES = { top: 28, bottom: 74, mid: 52 };
const colX = (i, n) => 12 + i * 75 / (n - 1);
const orgName = id => organisms.find(o => o.id === id)?.name || id;
const orgArt = id => `<img src="./assets/learning-v2/${id}.webp" alt="" width="96" height="96" draggable="false">`;
const org = (id, removed) => ({ id, name: orgName(id), html: orgArt(id), gone: id === removed });

// ---- p06: food courses ----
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
export function foodRun(removed) {
  return { label: '양분 달리기', bag: '양분', lines: runLines, prefix: 'run-p06', courses: ['A', 'B'].map(id => ({
    title: courses[id].title, failEnds: id === 'A', failLine: 'chainEnd', next: 'B 그물 달리기 →', start: 'plants',
    cols: courses[id].cols.map(col => Object.fromEntries(Object.entries(col).map(([k, v]) => [k, org(v, removed)]))),
    judge: (c, lane, from) => { const s = stepInto(id, c, lane, from, removed); return { ...s, name: s.to && orgName(s.to) }; },
  })) };
}

// ---- p02: sort courses ----
// gate: whether a thing is living. 바닷물 itself is nonliving (the 12-11 transfer item).
export function sortInto(type, lane) { return (lane === 'top') === (type === 'living'); }
export function sortRun(groups, transfer) {
  const todo = specimens.filter(s => !groups[s.id]).map(s => ({ ...s, html: specimenArt(s.id) }));
  if (!transfer) todo.push({ id: 'seawater', name: '바닷물', type: 'nonliving', html: '<img src="./assets/learning-v3/seawater.webp" alt="" width="96" height="96" draggable="false">' });
  const gate = (name, cls) => ({ id: cls, name, cls: `nr-gate ${cls}`, html: `<span class="nr-gate-sign">${name}</span>` });
  return { label: '분류 달리기', bag: '나눈 것', lines: sortLines, prefix: 'run-p02', auto: true, speed: 0.02, courses: todo.map(s => ({
    title: `${s.name}을(를) 어느 문으로?`.replace(/(.)을\(를\)/, (m, ch) => ch + ((ch.charCodeAt(0) - 0xAC00) % 28 ? '을' : '를')),
    item: s.id, start: s.id, carry: s.html, cols: [{ mid: { ...s } }, { top: gate('생물', 'living'), bottom: gate('비생물', 'nonliving') }],
    judge: (c, lane) => sortInto(s.type, lane) ? { ok: true, to: lane } : { ok: false, why: s.id === 'seawater' ? 'sea' : lane === 'top' ? 'toLiving' : 'toNonliving', name: s.name },
  })) };
}

// ---- p07: cause course ----
// The right card (index 0 in data) sits up or down by column and clue, so the answer is never always the same lane.
export const causeLane = (row, k) => (row + k) % 2 ? 'bottom' : 'top';
export function causeRun(row) {
  const c = causes[row], keys = ['action', 'change', 'impact'];
  const card = (k, j) => ({ id: `${k}:${j}`, name: c[k][j], cls: 'nr-card', html: causeArt(c[k][j]) });
  return { label: '원인 추적 달리기', bag: '이은 칸', lines: causeLines, prefix: 'run-p07', speed: 0.0085, courses: [{
    title: c.title, start: 'clue', note: c.clue,
    cols: [{ mid: { id: 'clue', name: '단서', cls: 'nr-card clue', html: `<img src="./assets/learning-v3/cause-${row ? 'cleared' : 'murky'}.webp" alt="" width="96" height="96" draggable="false">` } },
      ...keys.map((k, i) => { const right = causeLane(row, i); return { [right]: card(k, 0), [right === 'top' ? 'bottom' : 'top']: card(k, 1) }; })],
    judge: (col, lane) => { const k = keys[col - 1], right = causeLane(row, col - 1); return lane === right ? { ok: true, to: `${k}:0` } : { ok: false, why: 'wrong', name: c[k][1] }; },
  }] };
}

// ---- the run itself ----
export function mountLaneRun(spec, { reduced = false, say = () => {}, sound = () => {}, onStep = () => {}, onDone = () => {} } = {}) {
  const doc = document, layer = doc.createElement('div'), lines = spec.lines;
  layer.className = 'nutrient-run-layer';
  layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', spec.label);
  layer.innerHTML = `<div class="nr-panel"><header class="nr-head"><b class="nr-title"></b><span class="nr-bag" aria-live="polite"></span></header>
<p class="nr-note" hidden></p><div class="nr-course" role="application" aria-label="달리기 길. 위쪽을 누르면 위 길, 아래쪽을 누르면 아래 길"><div class="nr-plats"></div><div class="nr-runner" aria-hidden="true"><i></i></div></div>
<p class="nr-say" role="status"></p><div class="nr-controls"><button type="button" class="nr-lane" data-lane="top" aria-label="위 길로">▲<span>위 길</span></button>
<div class="nr-actions"></div><button type="button" class="nr-lane" data-lane="bottom" aria-label="아래 길로">▼<span>아래 길</span></button></div></div>`;
  doc.body.append(layer);
  const $ = s => layer.querySelector(s), runner = $('.nr-runner'), course = $('.nr-course');
  const speed = spec.speed || 0.0105; // % of the path per ms: about 8 s from start to end on the food path
  let i = 0, lane = 'top', x = 4, last = '', next = 1, bag = 0, state = 'ready', raf = 0, t0 = 0, y = LANES.mid, timer = 0, voiceT = 0;
  const results = spec.courses.map(() => null), cur = () => spec.courses[i], n = () => cur().cols.length;
  // 2026-12-22: after a fall or the goal the cue rings first and the line follows 0.35 s later (it started 30 ms after the cue, on top of it).
  const tell = (key, name = '', after = 0) => { $('.nr-say').innerHTML = (name ? `<b class="nr-tag">${name}</b> ` : '') + lines[key]; clearTimeout(voiceT);
    const id = `${spec.prefix}-${key}`; if (after) voiceT = setTimeout(() => { if (layer.isConnected) say(id); }, after); else say(id); };
  const actions = list => { $('.nr-actions').innerHTML = list.map(([label, act, main]) => `<button type="button" class="button ${main ? 'primary' : 'secondary'}" data-nr="${act}">${label}</button>`).join(''); };
  function draw() {
    const c = cur(), cols = c.cols;
    $('.nr-title').textContent = `${spec.label} · ${c.title}${spec.courses.length > 2 ? ` (${i + 1}/${spec.courses.length})` : ''}`;
    $('.nr-bag').textContent = `${spec.bag} ${bag}`;
    $('.nr-note').hidden = !c.note; $('.nr-note').textContent = c.note || '';
    $('.nr-plats').innerHTML = cols.map((col, k) => Object.entries(col).map(([ln, p]) => `<span class="nr-plat ${p.cls || ''} ${p.gone ? 'gone' : ''}" data-col="${k}" style="left:${colX(k, cols.length)}%;top:${LANES[ln]}%">\
${p.html}<small>${p.gone ? '× ' : ''}${p.name}</small></span>`).join('')).join('') +
      cols.slice(0, -1).map((_, k) => `<i class="nr-arrow" style="left:${(colX(k, cols.length) + colX(k + 1, cols.length)) / 2}%"></i>`).join('');
  }
  function place() {
    const ahead = cur().cols[Math.min(next, n() - 1)], want = x < colX(0, n()) + 6 || ahead.mid ? LANES.mid : LANES[lane];
    y += (want - y) * (reduced ? 1 : 0.18);
    runner.style.left = `${x}%`; runner.style.top = `${y}%`;
  }
  function frame(now) {
    if (state !== 'running') return;
    const dt = Math.min(50, now - (t0 || now)); t0 = now;
    x += dt * speed;
    if (next < n() && x >= colX(next, n())) {
      const s = cur().judge(next, lane, last);
      if (!s.ok) return fall(s);
      last = s.to; next += 1; bag += 1; sound('pick');
      runner.classList.remove('gulp'); void runner.offsetWidth; runner.classList.add('gulp');
      $('.nr-bag').textContent = `${spec.bag} ${bag}`;
      if (next === n()) return finish();
    }
    place(); raf = requestAnimationFrame(frame);
  }
  function start(k = i) {
    i = k; x = 4; last = cur().start; next = 1; lane = lane || 'top'; y = LANES.mid; t0 = 0; state = 'running';
    clearTimeout(voiceT); runner.classList.remove('fell', 'won'); runner.innerHTML = `<i></i>${cur().carry ? `<b class="nr-carry">${cur().carry}</b>` : ''}`; draw(); place(); actions([]); $('.nr-say').textContent = '';
    sound('experiment'); raf = requestAnimationFrame(frame);
  }
  function fall(s) {
    state = 'stopped'; runner.classList.add('fell'); place(); sound('error');
    tell(s.why, s.name, 350);
    if (!cur().failEnds) { actions([['다시 달리기', 'again', true]]); return; }
    results[i] = false;
    timer = setTimeout(() => { if (layer.isConnected) { tell(cur().failLine); actions([['다시 달리기', 'again'], [cur().next, 'next', true]]); } }, reduced ? 0 : 1400);
  }
  function finish() {
    state = 'stopped'; results[i] = true; runner.classList.add('won'); place(); sound('discover');
    onStep(i, cur());
    if (i === spec.courses.length - 1) { bag = 0; tell('goal', '', 350); actions([['확인 끝', 'done', true]]); return; }
    if (spec.auto) { timer = setTimeout(() => { if (layer.isConnected) start(i + 1); }, reduced ? 200 : 700); return; }
    tell('goal', '', 350); actions([[cur().next || '다음 →', 'next', true]]);
  }
  function setLane(v) { if (state === 'closed') return; lane = v; layer.querySelectorAll('.nr-lane').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lane === lane))); }
  function close(done) { cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(voiceT); state = 'closed'; layer.remove(); doc.removeEventListener('keydown', key); removeEventListener('hashchange', away); if (done) onDone(results.slice()); }
  // 2026-12-22: the tablet's Back button changes the page under the run, so the run leaves with it (it stayed on top of the map).
  const away = () => close(false);
  addEventListener('hashchange', away);
  const key = e => { if (e.key === 'ArrowUp') setLane('top'); else if (e.key === 'ArrowDown') setLane('bottom'); else if (e.key === 'Escape') close(false); };
  doc.addEventListener('keydown', key);
  // 2026-12-22: the second tap of a bounced finger on the button that opened the run landed here and switched the lane.
  const opened = performance.now(), early = e => e.timeStamp - opened < 300;
  layer.addEventListener('pointerdown', e => {
    if (early(e)) return;
    const b = e.target.closest('.nr-lane');
    if (b) { e.preventDefault(); setLane(b.dataset.lane); return; }
    if (e.target.closest('.nr-course')) { const r = course.getBoundingClientRect(); setLane(e.clientY < r.top + r.height / 2 ? 'top' : 'bottom'); }
  });
  layer.addEventListener('click', e => {
    if (early(e)) return;
    const act = e.target.closest('[data-nr]')?.dataset.nr;
    if (act === 'again' || act === 'go') start();
    else if (act === 'next') start(i + 1);
    else if (act === 'done') close(true);
    else if (act === 'quit') close(false);
  });
  draw(); place(); setLane('top');
  tell('intro'); actions([['달리기 시작', 'go', true]]);
  layer.querySelector('[data-nr="go"]').focus({ preventScroll: true });
  return { close: () => close(false) };
}

export function mountNutrientRun({ removed, onDone, ...opts }) {
  return mountLaneRun(foodRun(removed), { ...opts, onDone: r => onDone?.({ A: r[0], B: r[1] }) });
}
