// P02 시간 태엽 (2026-12-24) [4과14-01]: one found thing at a time stands in the meadow and the child winds a wooden dial.
// Time runs: a living thing grows and young ones appear, a nonliving thing stays as it was. What the child has just seen
// decides the side it is sent to, and every sorted thing takes its own place until the meadow is a whole living place.
// The verdict comes from the same data as the board (specimens), never from the drawing.
import { specimens } from './data.js';
import { openMini } from './mini-game.js';
import { specimenArt } from './visuals.js';

export const wheelLines = {
  intro: '태엽을 빙글빙글 돌려 봐. 시간이 흐르면 어떻게 될까?',
  look: '처음보다 커졌어? 맞는 쪽으로 보내 줘!',
  living: '맞아! 자라고 수도 늘어나니까 생물이야.',
  nonliving: '맞아! 스스로 자라지 않으니까 비생물이야.',
  grew: '시간이 흐르니 자랐지? 다시 보내 봐.',
  same: '시간이 흘러도 그대로였지? 다시 보내 봐.',
  sea: '바닷물 자체를 보는 거야. 바닷물이 자랐는지 다시 봐.',
  goal: '생물과 비생물이 함께 어울린 곳이 생태계야!',
};

// ---- rules (pure, tested without a screen) ----
export function wheelItems(groups, transfer) {
  const todo = specimens.filter(s => !groups[s.id]).map(({ id, name, type }) => ({ id, name, type }));
  if (!transfer) todo.push({ id: 'seawater', name: '바닷물', type: 'nonliving' });
  return todo;
}
export const sortInto = (type, side) => type === side;
// Degrees wound so far. A turn either way counts, and crossing the ±180° seam is not a jump.
export const wind = (total, from, to) => total + Math.abs(((to - from + 540) % 360 + 360) % 360 - 180);
export const need = i => i ? 270 : 450; // three quarters of a turn, a turn and a quarter for the first thing

// What time adds around a living thing: [picture, x, y (share of the thing's box), size, when it shows].
const young = {
  tree: [['alt-sapling', -.56, .34, .34, .3], ['alt-sapling', .57, .33, .36, .55], ['alt-sapling', -.3, .43, .22, .8]],
  frog: [['frog', -.57, .34, .3, .35], ['alt-frog', .57, .3, .36, .6], ['frog', -.3, .43, .22, .82]],
  mushroom: [['alt-mushroom', -.55, .3, .38, .3], ['mushroom', .56, .33, .34, .55], ['alt-mushroom', -.28, .43, .24, .8]],
  sparrow: [['sparrow', -.57, .33, .3, .35], ['alt-sparrow', .57, .26, .38, .6], ['sparrow', -.3, .43, .22, .82]],
  dragonfly: [['dragonfly', -.56, -.26, .34, .35], ['dragonfly', .56, .28, .36, .6], ['dragonfly', -.44, .38, .28, .82]],
};
// How long the dial runs for each thing: a tree needs years, a mushroom only days. The rest take 60 days.
const span = { tree: [20, '년'], stone: [20, '년'], dragonfly: [12, '달'], mushroom: [10, '일'] };
// Its own place in the scene: [x, y, width] in % of the screen (so none is cropped at 4:3), wide screens first, upright second.
const spots = {
  tree: [[21, 41, 15], [17, 43, 26]], sparrow: [[6, 21, 6], [33, 20, 13]], frog: [[80, 79, 7.5], [80, 61, 14]],
  mushroom: [[92, 84, 9], [86, 91, 14]], water: [[91, 52, 14], [84, 49, 26]], sun: [[75, 16, 8], [80, 15, 18]],
  soil: [[23, 85, 12], [15, 91, 15]], stone: [[71, 81, 6.5], [64, 87, 12]], dragonfly: [[80, 31, 6.5], [62, 31, 14]],
  air: [[31, 47, 8], [15, 57, 14]], seawater: [[56, 79, 7], [38, 87, 12]],
};
const pic = name => name.startsWith('alt-') ? `<img class="specimen-art" src="./assets/learning-v3/${name}.webp" alt="" width="96" height="96" draggable="false">` : specimenArt(name);
const art = id => id === 'seawater' ? '<img class="tw-sea" src="./assets/learning-v3/seawater.webp" alt="" width="640" height="640" draggable="false">' : specimenArt(id);
const dial = `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="tw-gear">${Array.from({ length: 12 }, (_, i) => `<rect x="88" y="1" width="24" height="26" rx="8" fill="#8a5426" stroke="#4d2b10" stroke-width="3" transform="rotate(${i * 30} 100 100)"/>`).join('')}
<circle cx="100" cy="100" r="82" fill="#c98a45" stroke="#4d2b10" stroke-width="5"/><circle cx="100" cy="100" r="68" fill="none" stroke="#a66a2e" stroke-width="3"/><path d="M36 74Q100 40 164 74M32 112Q100 84 168 112M44 146Q100 124 156 146" fill="none" stroke="#a66a2e" stroke-width="3" stroke-linecap="round"/>
<circle cx="100" cy="35" r="17" fill="#ffd75e" stroke="#4d2b10" stroke-width="4"/><circle cx="95" cy="30" r="5" fill="#fff6cf"/></g>
<circle cx="100" cy="100" r="43" fill="#fffdf1" stroke="#4d2b10" stroke-width="5"/></svg>`;
// Two bent arrows around the dial: the shape of the movement, shown until it has been turned once.
const arrows = `<svg class="tw-turn" viewBox="0 0 260 260" aria-hidden="true">${[0, 180].map(a => `<g transform="rotate(${a} 130 130)"><path d="M216 60A111 111 0 0 1 226 185" fill="none" stroke="#17493a" stroke-width="19" stroke-linecap="round"/><path d="M197 186 244 208 250 158Z" fill="#17493a" stroke="#17493a" stroke-width="8" stroke-linejoin="round"/><path d="M216 60A111 111 0 0 1 226 185" fill="none" stroke="#ffd23e" stroke-width="11" stroke-linecap="round"/><path d="M197 186 244 208 250 158Z" fill="#ffd23e"/></g>`).join('')}</svg>`;

export function mountTimeWheel({ groups, transfer, reduced = false, say = () => {}, sound = () => {}, onStep = () => {}, onDone = () => {} } = {}) {
  const items = wheelItems(groups, transfer);
  let i = -1, item, total = 0, k = 0, state = 'turn', raf = 0, steps = 0, grip = null, hold = null, busy = false;
  const mini = openMini({ title: '시간 태엽', cls: 'time-wheel', prefix: 'wheel-p02', lines: wheelLines, reduced, say, sound,
    onClose: () => { cancelAnimationFrame(raf); if (steps) onDone(); } });
  const { layer, stage, still } = mini, told = new Set();
  const side = (id, name, pics) => `<button type="button" class="tw-side" data-side="${id}" aria-label="${name}로 보내기"><span class="tw-hole">${pics.map(p => specimenArt(p)).join('')}</span><b>${name}</b></button>`;
  stage.innerHTML = `<div class="tw-world"><div class="tw-night"></div><i class="tw-sun"></i><i class="tw-moon"></i></div><div class="tw-placed"></div>
<div class="tw-play">${side('living', '생물 요소', ['tree', 'frog', 'sparrow'])}<div class="tw-mid"><div class="tw-thing"></div><b class="tw-name"></b>
<div class="tw-dial" role="slider" tabindex="0" aria-label="시간 태엽" aria-valuemin="0" aria-valuemax="100">${arrows}${dial}<span class="tw-day"></span><i class="tw-hand" aria-hidden="true">👆</i></div></div>${side('nonliving', '비생물 요소', ['water', 'stone', 'soil'])}</div>`;
  const $ = s => stage.querySelector(s), thing = $('.tw-thing'), wheel = $('.tw-dial'), play = $('.tw-play');
  const line = key => { if (told.has(key)) layer.querySelector('.mini-say span').textContent = wheelLines[key]; else { told.add(key); mini.tell(key, { after: 350 }); } };

  // One picture of the moment: k is how much of the time has passed (0..1), eased towards what was wound.
  function paint() {
    const p = (.25 + k * 2) % 1, day = p < .5, a = (day ? p : p - .5) * 2, lift = Math.sin(Math.PI * a), living = item.type === 'living';
    stage.style.setProperty('--k', k.toFixed(3));
    stage.style.setProperty('--night', day ? 0 : Math.min(1, 1.7 * lift).toFixed(3));
    for (const [el, on] of [[$('.tw-sun'), day && item.id !== 'sun' && !$('.tw-spot.is-sun')], [$('.tw-moon'), !day]]) { el.style.left = `${8 + 84 * a}%`; el.style.top = `${34 - 25 * lift}%`; el.style.opacity = on ? Math.min(1, 3 * lift) : 0; }
    thing.style.setProperty('--size', living ? .62 + .38 * k : .62);
    thing.style.setProperty('--sway', `${living ? 0 : Math.sin(k * 26) * (item.id === 'stone' || item.id === 'soil' ? 0 : 5)}deg`);
    $('.tw-gear').style.rotate = `${total}deg`;
    const [most, unit] = span[item.id] || [60, '일'], when = Math.round(k * most);
    $('.tw-day').innerHTML = when ? `<b>${when}</b>${unit} 뒤` : '<b>지금</b>';
    wheel.setAttribute('aria-valuenow', Math.round(k * 100)); wheel.setAttribute('aria-valuetext', when ? `${when}${unit} 뒤` : '지금');
  }
  function run() {
    const goal = Math.min(1, total / need(i));
    k = still || Math.abs(goal - k) < .004 ? goal : k + (goal - k) * .14;
    paint();
    if (state === 'turn' && k === 1) ready();
    raf = k === goal ? 0 : requestAnimationFrame(run);
  }
  const roll = () => { if (!raf) raf = requestAnimationFrame(run); };
  function turn(to) {
    if (state !== 'turn') return;
    const quarter = Math.floor(total / 90);
    total = Math.min(need(i), to); wheel.classList.add('used');
    if (Math.floor(total / 90) !== quarter) sound('pick');
    roll();
  }
  function next() {
    // An answer given while the dial still replays leaves its frame pending: stop it, or the next dial never rolls.
    cancelAnimationFrame(raf); raf = 0;
    item = items[++i]; total = 0; k = 0; state = 'turn'; busy = false;
    mini.count(`${i + 1} / ${items.length}`);
    thing.className = `tw-thing ${item.type} is-${item.id}`; thing.style.cssText = '';
    thing.innerHTML = `<i class="tw-ring"></i><span class="tw-body">${art(item.id)}</span>${(young[item.id] || []).map(([name, x, y, w, t]) => `<span class="tw-young" style="--x:${x};--y:${y};--w:${w};--t:${t}">${pic(name)}</span>`).join('')}`;
    $('.tw-name').textContent = item.name; play.classList.remove('awake'); wheel.classList.toggle('used', i > 0);
    if (!still) thing.animate([{ transform: 'translateY(-46vh) scale(.6)', opacity: 0 }, { transform: 'translateY(4%) scale(1.05,.94)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    paint(); line('intro');
  }
  function ready() { state = 'sort'; play.classList.add('awake'); sound('discover'); line('look'); }
  function nudge() { sound('error'); wheel.classList.remove('nudge'); void wheel.offsetWidth; wheel.classList.add('nudge'); }

  function send(to) {
    if (busy || state === 'end') return;
    if (state === 'turn') return nudge();
    busy = true; stage.querySelectorAll('.tw-side').forEach(b => b.classList.remove('near'));
    const door = $(`[data-side="${to}"]`), d = door.getBoundingClientRect(), r = thing.getBoundingClientRect(), cx = d.left + d.width / 2, cy = d.top + d.width / 2;
    const at = `translate(${cx - r.left - r.width / 2 + dragX()}px,${cy - r.top - r.height / 2 + dragY()}px) scale(.42)`, from = thing.style.transform || 'none';
    const right = sortInto(item.type, to);
    const move = still ? Promise.resolve() : thing.animate(right ? [{ transform: from }, { transform: at }] : [{ transform: from }, { transform: at, offset: .4 }, { transform: at, offset: .55 }, { transform: 'none' }], { duration: right ? 380 : 900, easing: 'ease-in-out', fill: right ? 'forwards' : 'none' }).finished;
    if (!right) {
      thing.style.transform = '';
      mini.later(() => { sound('error'); door.classList.add('no'); }, still ? 0 : 380); mini.later(() => door.classList.remove('no'), 900);
      // The same time passes once more by itself, so what the line says can be seen again.
      told.delete(item.id === 'seawater' ? 'sea' : item.type === 'living' ? 'grew' : 'same');
      line(item.id === 'seawater' ? 'sea' : item.type === 'living' ? 'grew' : 'same');
      mini.later(() => { busy = false; replay(); }, still ? 0 : 900);
      return;
    }
    move.then(() => {
      if (!layer.isConnected) return;
      sound('connect'); mini.burst(cx, cy); door.classList.add('yes'); mini.later(() => door.classList.remove('yes'), 600);
      place(item, cx, cy); steps += 1; onStep(item.id); line(item.type);
      thing.getAnimations().forEach(x => x.cancel()); thing.innerHTML = ''; $('.tw-name').textContent = ''; play.classList.remove('awake');
      mini.later(i === items.length - 1 ? finish : next, still ? 500 : 1250);
    }, () => {});
  }
  function replay() {
    if (still) return;
    const start = performance.now(), sorting = i;
    const step = now => {
      if (!layer.isConnected || busy || i !== sorting || state !== 'sort') { raf = 0; return; }
      const t = (now - start) / 2600; k = t < .22 ? 1 - t / .22 : Math.min(1, (t - .22) / .78); total = need(i) * k; paint();
      if (t < 1) raf = requestAnimationFrame(step); else raf = 0;
    };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  function place({ id, name }, cx, cy) {
    const el = document.createElement('span'), [wide, tall] = spots[id] || spots.stone;
    el.className = `tw-spot is-${id}`; el.setAttribute('role', 'img'); el.setAttribute('aria-label', name); el.innerHTML = `${art(id)}<b>${name}</b>`;
    el.style.cssText = `--wx:${wide[0]}%;--wy:${wide[1]}%;--ww:${wide[2]}%;--tx:${tall[0]}%;--ty:${tall[1]}%;--tw:${tall[2]}%`;
    $('.tw-placed').append(el);
    if (still || cx === undefined) return;
    const r = el.getBoundingClientRect();
    el.animate([{ transform: `translate(${cx - r.left - r.width / 2}px,${cy - r.top - r.height / 2}px) scale(1.2)`, opacity: .4 }, { transform: 'translateY(-14px) scale(1.12)', opacity: 1, offset: .8 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.6,.3,1)' });
  }
  function finish() {
    state = 'end'; k = 0; total = 0; paint();
    layer.classList.add('tw-end'); play.remove(); mini.count('');
    stage.insertAdjacentHTML('beforeend', '<div class="tw-final"><b>생태계</b><button type="button" class="mini-go">다 나눴어!</button></div>');
    const go = $('.mini-go'); go.addEventListener('click', mini.close); go.focus({ preventScroll: true });
    sound('discover'); line('goal');
    [[.3, .35], [.7, .3], [.5, .55]].forEach(([x, y], n) => mini.later(() => mini.burst(innerWidth * x, innerHeight * y, 16), n * 260));
  }

  // ---- hands ----
  const angle = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  const dragX = () => hold ? hold.dx : 0, dragY = () => hold ? hold.dy : 0;
  const sideAt = x => x < innerWidth * .36 ? 'living' : x > innerWidth * .64 ? 'nonliving' : '';
  stage.addEventListener('pointerdown', e => {
    if (mini.early(e) || !e.isPrimary || grip || hold) return;
    if (e.target.closest('.tw-dial')) { grip = { a: angle(e), moved: 0 }; wheel.setPointerCapture(e.pointerId); }
    else if (e.target.closest('.tw-thing') && !busy && state !== 'end') { hold = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: e.timeStamp }; thing.setPointerCapture(e.pointerId); }
  });
  stage.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    if (grip) { const a = angle(e), to = wind(total, grip.a, a); grip.moved += to - total; grip.a = a; turn(to); }
    else if (hold && state === 'sort') {
      hold.dx = e.clientX - hold.x; hold.dy = e.clientY - hold.y; thing.style.transform = `translate(${hold.dx}px,${hold.dy}px) rotate(${hold.dx / 30}deg)`;
      stage.querySelectorAll('.tw-side').forEach(b => b.classList.toggle('near', b.dataset.side === sideAt(e.clientX)));
    }
  });
  const release = e => {
    if (!e.isPrimary) return;
    if (grip) { if (e.type === 'pointerup' && grip.moved < 12) turn(total + 90); grip = null; return; }
    if (!hold) return;
    const { dx, t } = hold, flick = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, e.timeStamp - t) > .5;
    const to = e.type === 'pointerup' ? (flick ? (dx < 0 ? 'living' : 'nonliving') : Math.abs(dx) > 40 ? sideAt(e.clientX) : '') : '';
    if (state === 'turn' && e.type === 'pointerup') nudge();
    if (to) send(to);
    else { const from = thing.style.transform; thing.style.transform = ''; if (from && !still) thing.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
    stage.querySelectorAll('.tw-side').forEach(b => b.classList.remove('near')); hold = null;
  };
  stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
  stage.addEventListener('click', e => { const b = e.target.closest('.tw-side'); if (b && !mini.early(e)) send(b.dataset.side); });
  layer.addEventListener('keydown', e => {
    const onSide = e.target.closest('.tw-side');
    if (state === 'turn' && (e.key === 'ArrowRight' || e.key === 'ArrowUp' || (e.key === ' ' && !onSide))) { e.preventDefault(); turn(total + 90); }
    else if (state === 'sort' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); send(e.key === 'ArrowLeft' ? 'living' : 'nonliving'); }
  });

  // Things sorted before (on the board, or in a round that was left early) already stand in the meadow.
  for (const s of specimens) if (groups[s.id]) place(s);
  next(); wheel.focus({ preventScroll: true });
  return { close: mini.close };
}
