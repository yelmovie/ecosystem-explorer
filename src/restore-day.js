// P09 「물가 되살리기」 (2026-12-24, replaces the point game). The river of p08 fills the screen. The child stops the
// dirty water, picks up the litter and plants the bare hill (any order), then calls the living things back in food order.
// What is kept: d.selected (healed places), d.back (who returned), d.ran, d.reason. Half-done counts live in `session` only.
import { backIds, canReturn, comeBack, eats, placeReady, allBack } from './engine.js';
import { organisms } from './data.js';
import { specimenArt } from './visuals.js';

const art = name => `<img src="./assets/web/restore-${name}.webp" alt="" decoding="async" draggable="false">`;
const nameOf = id => ({ plants: '풀', mushroom: '버섯' })[id] || organisms.find(o => o.id === id).name;
const has = (word, yes, no) => word + ((word.charCodeAt(word.length - 1) - 0xAC00) % 28 ? yes : no);
// Places are fractions (%) of the river picture. z: how close the picture comes when the child works there.
const places = [
  { id: 'source', label: '더러운 물', name: '더러운 물이 나오는 배수구', x: 23, y: 45, pic: '<img src="./assets/learning-v3/cause-dump.webp" alt="" draggable="false">' },
  { id: 'clean', label: '쓰레기', name: '쓰레기가 쌓인 물가', x: 15.5, y: 71, pic: art('bag') },
  { id: 'trees', label: '맨땅', name: '나무가 없는 언덕', x: 80, y: 48, pic: '<img src="./assets/learning-v3/cause-cleared.webp" alt="" draggable="false">' },
];
const cameras = { all: [47.5, 50, 1], source: [27, 53, 1.9], clean: [16, 62, 2], trees: [79, 42, 1.7], back: [77, 56, 1.4], why: [58, 40, 1], done: [58, 50, 1] };
export const litter = [['bag', '비닐봉지', 7.6, 53.5, 7], ['bottle', '물병', 17.4, 61.5, 6.6], ['tray', '플라스틱 그릇', 9.4, 70.5, 6.4], ['can', '깡통', 18.6, 73.5, 5.4], ['wrapper', '과자 봉지', 13.6, 81.5, 6]];
export const holes = [[69, 38], [79, 47], [87.5, 33]];
const tools = [['fish', '물고기'], ['filter', '거름망'], ['bucket', '양동이']];
const spots = { plants: [60.5, 47, 11], grasshopper: [78, 50, 13.5], frog: [67.5, 72, 11], snake: [87.5, 74, 12.5], mushroom: [93.5, 47, 11] };
const arrows = { grasshopper: 'M65.8 27.6 Q68.4 25.6 70.6 27.4', frog: 'M76.6 33 Q76 36.4 73.4 38', snake: 'M73.4 42.6 Q77 45.2 80.6 42.8', mushroom: 'M90 21.4 Q77 13.6 64.6 21.2' };
const callOrder = ['frog', 'plants', 'snake', 'mushroom', 'grasshopper'];
const reasons = [['animals', ['frog', 'snake'], '동물을 많이 데려와서'], ['source', ['filter', 'sapling'], '더러운 물을 막고 살 곳을 만들어서'], ['wait', [], '가만히 오래 기다려서']];

// look (2026-12-26): what has to be looked at again after a wrong try, before the choices open: 'pipe' (a tool), 'why' (the reason),
// or the animal that came too early and waits with its thought.
export const session = { draft: null, place: '', tool: '', litter: new Set(), holes: [0, 0, 0], asked: false, look: '' };
export function resetSession(d = null) { Object.assign(session, { draft: d, place: '', tool: '', litter: new Set(), holes: [0, 0, 0], asked: false, look: '' }); }

// The next useful touch: the guide line shows it, and the teacher's auto-play presses `play` (never an answer).
export function nextMove(d, at = session) {
  if (at === session && at.draft !== d) resetSession(d); // another draft (a replay, a teacher demo) starts with clean hands
  if (!placeReady(d)) {
    if (!at.place || d.selected.includes(at.place)) return { text: '아픈 곳을 골라 눌러 봐.', selector: '.rd[data-view="all"] .rd-mark:not(.done)', play: `go:${places.find(p => !d.selected.includes(p.id)).id}` };
    if (at.place === 'source') return at.look ? { text: '더러운 물이 나오는 곳을 눌러 잘 봐.', selector: '.rd-pipe', play: 'spot:pipe' } : at.tool
      ? { text: '더러운 물이 나오는 곳에 놓아 봐.', selector: '.rd-pipe', play: at.tool === 'filter' ? 'spot:pipe' : 'tool:filter' }
      : { text: '무엇으로 더러운 물을 막을까? 끌어다 놓아 봐.', selector: '.rd-tools .rd-card', group: true, play: 'tool:filter' };
    if (at.place === 'clean') return { text: '쓰레기를 바구니에 담아 줘.', selector: '.rd-litter:not(.in)', play: `litter:${litter.findIndex((_, i) => !at.litter.has(i))}` };
    const i = at.holes.findIndex(n => n === 1), j = at.holes.indexOf(0);
    return i >= 0 ? { text: '심은 나무를 톡 눌러 물을 줘.', selector: '.rd-hole.planted', play: `hole:${i}` } : { text: '구멍에 나무를 심어 줘.', selector: '.rd-hole:not(.planted,.grown)', play: `hole:${j}` };
  }
  if (!allBack(d) && at.look) return { text: '생각 풍선을 눌러 무엇을 먹는지 봐.', selector: `[data-org="${at.look}"] .rd-think`, pause: '생각 풍선을 볼 차례' };
  if (!allBack(d)) return { text: d.back.length ? '다음은 누가 올 수 있을까?' : '누가 가장 먼저 돌아올 수 있을까?', selector: '.rd-calls .rd-card:not([hidden])', group: true, pause: '누구를 부를지 고를 차례' };
  if (at.look) return { text: '우리가 맨 처음 고친 곳을 눌러 봐.', selector: '.rd-pipe', pause: '맨 처음 고친 곳을 볼 차례' };
  return { text: '물가가 왜 되살아났을까?', selector: '.rd-why .rd-answer', group: true, pause: '까닭을 고를 차례' };
}

// Everything the stage ever shows is in the page from the start; paint() only turns parts on and off, so a tap never
// redraws the river. Positions inside .rd-river are % of the picture.
export function restoreView() {
  const at = (x, y, w) => `style="left:${x}%;top:${y}%${w ? `;width:${w}%` : ''}"`;
  const press = (value, cls, body, label, more = '') => `<button type="button" class="${cls}" data-action="restore" data-value="${value}" aria-label="${label}" ${more}>${body}</button>`;
  const picture = (src, cls, alt = '') => `<img class="rd-pic ${cls}" src="${src}" alt="${alt}" width="1280" height="720" draggable="false">`;
  return `<div class="rd" data-view="all"><div class="rd-scene" data-drop="rd" data-group="scene"><div class="rd-river">\
${picture('./assets/learning-v2/river-neglect.webp', '', '더러운 물이 흐르고 쓰레기가 쌓인 물가')}${['spots', 'bank', 'water', 'hill'].map(id => picture(`./assets/web/restore-heal-${id}.webp`, `rd-heal rd-${id}`)).join('')}\
${picture('./assets/learning-v2/river-protect.webp', 'rd-living')}<div class="rd-flow" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>\
<span class="rd-swim" aria-hidden="true">${art('fish')}</span><span class="rd-act" aria-hidden="true">${art('fish')}${art('bucket')}</span>\
${press('spot:pipe', 'rd-pipe', art('filter'), '더러운 물이 나오는 배수구', 'data-drop="rd" data-group="pipe"')}\
${litter.map(([id, name, x, y, w], i) => press(`litter:${i}`, 'rd-litter', art(id), `${name} 줍기`, `${at(x, y, w)} data-drag="rd" data-item="litter:${i}"`)).join('')}\
${holes.map(([x, y], i) => press(`hole:${i}`, 'rd-hole', `<i class="rd-pit"></i>${specimenArt('sapling')}<i class="rd-rain"></i>`, `${i + 1}번째 구멍`, `${at(x, y)} data-drop="rd" data-group="hole:${i}"`)).join('')}\
<svg class="rd-arrows" viewBox="0 0 100 56.25" aria-hidden="true"><defs><marker id="rd-tip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M1 1 9 5 1 9Z"/></marker></defs>${Object.entries(arrows).map(([id, p]) => `<g data-arrow="${id}"><path d="${p}"/><path d="${p}" marker-end="url(#rd-tip)"/></g>`).join('')}</svg>\
${backIds.map(id => `<span class="rd-org" data-org="${id}" ${at(...spots[id])}>${eats[id] ? press(`think:${id}`, 'rd-think', `${specimenArt(eats[id])}<b>?</b>`, `${nameOf(id)}의 생각 풍선 보기`, 'hidden') : ''}${specimenArt(id)}</span>`).join('')}\
${places.map(p => press(`go:${p.id}`, 'rd-mark', `<span class="rd-disc">${p.pic}</span><b>${p.label}</b>`, p.name, at(p.x, p.y))).join('')}</div>\
<span class="rd-basket" data-drop="rd" data-group="basket"><img src="./assets/learning-v3/prop-basket.webp" alt="" draggable="false">${litter.map(([id]) => art(id)).join('')}</span></div>\
${press('go:', 'rd-out', '↩ 강 전체 보기', '강 전체 보기')}\
<div class="rd-tray rd-tools" role="group" aria-label="도구">${tools.map(([id, name]) => press(`tool:${id}`, 'rd-card', `${art(id)}<b>${name}</b>`, name, `data-drag="rd" data-item="tool:${id}"`)).join('')}</div>\
<div class="rd-tray rd-plant">${press('sapling', 'rd-card', `${specimenArt('sapling')}<b>어린나무</b>`, '어린나무 심기', 'data-drag="rd" data-item="sapling"')}</div>\
<div class="rd-tray rd-calls" role="group" aria-label="돌아올 생물">${callOrder.map(id => press(`call:${id}`, 'rd-card', `${specimenArt(id)}<b>${nameOf(id)}</b>`, `${nameOf(id)} 부르기`, `data-drag="rd" data-item="call:${id}"`)).join('')}</div>\
<div class="rd-tray rd-why" role="group" aria-label="물가가 되살아난 까닭"><h3>물가가 왜 되살아났을까?</h3><div>${reasons.map(([id, pics, text]) => press(`why:${id}`, 'rd-answer', `<span>${pics.map(p => p === 'filter' ? art(p) : specimenArt(p)).join('') || '<svg class="rd-clock" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><path d="M30 14V30"/><path d="M30 30 42 37"/></svg>'}</span><b>${text}</b>`, text)).join('')}</div></div></div>`;
}

const cheer = { plants: '풀이 자랐어! 햇빛으로 양분을 만들어.', grasshopper: '풀을 먹으러 메뚜기가 왔어!', frog: '메뚜기를 먹으러 개구리가 왔어!', snake: '개구리를 먹으러 뱀이 왔어!', mushroom: '버섯이 죽은 나무를 분해해. 양분이 흙으로 돌아가!' };
const healed = { source: '더러운 물을 막았어! 물이 맑아져.', clean: '쓰레기를 다 주웠어! 물가가 깨끗해.', trees: '숨고 살아갈 곳이 생겼어!' };

export function mountRestoreDay(root, ctx) {
  if (!root) return null;
  const d = ctx.draft, S = session, $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  if (S.draft !== d) resetSession(d);
  const still = ctx.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = $('.rd-scene'), river = $('.rd-river'), timers = new Set();
  let busy = 0, looks = {};
  const later = (fn, ms, real) => { const t = setTimeout(() => { timers.delete(t); if (root.isConnected) fn(); }, still && !real ? Math.min(ms, 60) : ms); timers.add(t); };
  const hold = ms => { busy = performance.now() + (still ? 0 : ms); };
  const view = () => ctx.done || allBack(d) && d.reason ? 'done' : allBack(d) ? 'why' : placeReady(d) && !looks.heal ? 'back' : S.place || looks.heal || 'all';
  const pop = el => { if (!still) el?.animate([{ scale: .7 }, { scale: 1.18 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); };

  function camera(v) {
    const w = scene.clientWidth, h = scene.clientHeight; if (!w || !h) return;
    const tray = all('.rd-tray').find(t => !t.hidden), over = tray && getComputedStyle(tray).position === 'absolute' ? tray.offsetHeight : 0;
    const W = Math.max(w, h * 16 / 9), H = W * 9 / 16, [x, y, z] = cameras[v], keep = (n, low) => Math.min(0, Math.max(low, n));
    river.style.width = `${W}px`; river.style.height = `${H}px`;
    river.style.transform = `translate(${keep(w / 2 - x / 100 * W * z, w - W * z)}px,${keep((h - over) / 2 - y / 100 * H * z, h - H * z)}px) scale(${z})`;
  }
  function paint() {
    const v = view(), end = v === 'done', on = id => end || d.selected.includes(id), show = (s, yes) => all(s).forEach(el => { el.hidden = !yes; });
    const held = root.contains(document.activeElement) && document.activeElement;
    root.dataset.view = v; root.dataset.tool = S.tool;
    $('.rd-water').classList.toggle('on', on('source')); $('.rd-flow').classList.toggle('clear', on('source'));
    $('.rd-swim').classList.toggle('on', on('source') && v !== 'source');
    $('.rd-bank').classList.toggle('on', on('clean')); $('.rd-bank').style.setProperty('--grow', S.litter.size);
    $('.rd-hill').classList.toggle('on', on('trees')); $('.rd-living').classList.toggle('on', end || v === 'why');
    const pipe = $('.rd-pipe'); pipe.classList.toggle('fixed', on('source')); pipe.classList.toggle('look', S.look === 'why' || S.look === 'pipe' && performance.now() >= busy); pipe.disabled = S.look !== 'why' && (v !== 'source' || on('source'));
    all('.rd-litter').forEach((el, i) => { const gone = on('clean') || S.litter.has(i); el.classList.toggle('in', gone); el.disabled = gone || v !== 'clean'; });
    all('.rd-basket img').forEach((el, i) => i && el.classList.toggle('in', on('clean') || S.litter.has(i - 1)));
    all('.rd-hole').forEach((el, i) => { const n = on('trees') ? 2 : S.holes[i]; el.classList.toggle('planted', n === 1); el.classList.toggle('grown', n === 2); $('.rd-hill').style.setProperty(`--g${i + 1}`, n === 2 ? '16%' : '0%');
      el.disabled = n === 2 || v !== 'trees'; el.setAttribute('aria-label', n === 1 ? '심은 나무에 물 주기' : `${i + 1}번째 구멍에 나무 심기`); });
    all('.rd-mark').forEach(el => { const id = el.dataset.value.slice(3); el.classList.toggle('done', on(id)); el.disabled = on(id) || v !== 'all'; });
    all('.rd-org').forEach(el => { const id = el.dataset.org, waits = S.look === id, think = el.querySelector('.rd-think'); el.classList.toggle('here', end || d.back.includes(id)); el.classList.toggle('visit', waits); if (think) { think.disabled = !waits; think.hidden = !waits && !el.classList.contains('leave'); } });
    all('.rd-arrows g').forEach(el => { const id = el.dataset.arrow; el.classList.toggle('on', end || d.back.includes(id) && d.back.includes(eats[id] || 'plants')); });
    show('.rd-out', ['source', 'clean', 'trees'].includes(v) && !on(v)); show('.rd-basket', v === 'clean');
    show('.rd-tools', v === 'source' && !on('source')); show('.rd-plant', v === 'trees' && !on('trees')); show('.rd-calls', v === 'back'); show('.rd-why', v === 'why' && S.asked);
    all('.rd-tools .rd-card').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.value === `tool:${S.tool}`)));
    all('.rd-calls .rd-card').forEach(el => { el.hidden = d.back.includes(el.dataset.value.slice(5)); });
    // Shut until the clue is looked at again: a press on them only points to it (app-actions.js), and they cannot be dragged.
    all(v === 'source' ? '.rd-tools .rd-card' : '.rd-calls .rd-card,.rd-answer').forEach(el => { if (S.look) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled'); });
    camera(v);
    if (held && (held.disabled || held.closest('[hidden]'))) (all('button:not(:disabled)').find(b => !b.closest('[hidden]')))?.focus({ preventScroll: true });
  }
  const update = () => { paint(); ctx.changed(); };

  function heal(id) {
    if (!d.selected.includes(id)) d.selected.push(id);
    if (id === 'trees' && !d.selected.includes('habitat')) d.selected.push('habitat'); // planting is also making a home
    S.place = ''; S.tool = ''; looks.heal = id;
    ctx.sound('discover'); hold(2600); update(); ctx.toast(healed[id]);
    // The picture pulls back while the change is still spreading, so the whole river is seen getting better.
    later(() => { looks.heal = 'all'; paint(); }, 1100);
    later(() => { looks.heal = ''; update(); if (placeReady(d)) ctx.toast('살 곳이 준비됐어! 이제 친구들을 불러 보자.'); }, 3000);
  }
  function useTool(id) {
    S.tool = '';
    if (id === 'filter') { heal('source'); pop($('.rd-pipe img')); return; }
    const act = $('.rd-act'), water = $('.rd-water');
    S.look = 'pipe'; hold(1900); paint(); ctx.sound(id === 'fish' ? 'pick' : 'experiment');
    act.className = 'rd-act'; void act.offsetWidth; act.classList.add(id); water.classList.toggle('bail', id === 'bucket');
    later(() => { act.className = 'rd-act'; water.classList.remove('bail'); update(); }, 2500, true); // now the pipe glows
    later(() => S.look === 'pipe' && ctx.toast(id === 'fish' ? '물이 더러워서 물고기가 떠났어. 물이 나오는 곳을 눌러 봐!' : '퍼내도 또 흘러나와. 물이 나오는 곳을 눌러 봐!', true), 1300, true);
  }
  function pick(i) {
    if (S.litter.has(i) || !litter[i]) return;
    const el = all('.rd-litter')[i], a = el.getBoundingClientRect(), b = $('.rd-basket').getBoundingClientRect();
    S.litter.add(i); ctx.sound('pick');
    if (!still && a.width && !looks.dropped) { // it flies into the basket
      const fly = el.firstElementChild.cloneNode(); fly.className = 'rd-fly'; fly.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px`; document.body.append(fly);
      const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .3 - a.top - a.height / 2;
      fly.animate([{ transform: 'none' }, { transform: `translate(${dx / 2}px,${dy / 2 - 90}px) rotate(120deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(220deg)`, opacity: .9 }], { duration: 560, easing: 'ease-in-out' }).finished.then(() => fly.remove(), () => fly.remove());
    }
    later(() => pop($('.rd-basket')), looks.dropped ? 0 : 520);
    if (S.litter.size === litter.length) { hold(800); paint(); later(() => heal('clean'), 620); } else update();
  }
  function plant(i, water = true) {
    if (S.holes[i] === 0) { S.holes[i] = 1; ctx.sound('connect'); update(); pop(all('.rd-hole')[i].querySelector('.specimen-art')); return; }
    if (S.holes[i] !== 1 || !water) return;
    S.holes[i] = 2; ctx.sound('discover'); const el = all('.rd-hole')[i]; el.classList.add('wet'); later(() => el.classList.remove('wet'), 900);
    if (S.holes.every(n => n === 2)) { hold(1100); paint(); later(() => heal('trees'), 900); } else update();
  }
  function call(id) {
    if (!backIds.includes(id) || d.back.includes(id)) return;
    const el = $(`[data-org="${id}"]`);
    if (canReturn(id, d.back)) {
      comeBack(d, id); if (allBack(d)) d.reason = ''; // a save from the old plan game may still carry its reason
      ctx.sound('connect'); hold(700); el.classList.remove('leave'); update(); ctx.toast(cheer[id]);
      if (allBack(d)) { S.asked = false; hold(2600); later(() => { S.asked = true; ctx.sound('discover'); update(); }, 2400); }
      return;
    }
    // It comes, finds nothing to eat, and waits. Nobody else is called until the child has looked into its thought.
    S.look = id; el.classList.remove('leave'); hold(700); paint();
    ctx.nudge('p09:call', [`${has(nameOf(id), '이', '가')} 왔는데 먹을 것이 없어. 생각 풍선을 눌러 봐.`, `${has(nameOf(id), '은', '는')} 무엇을 먹지? 생각 풍선을 눌러 봐.`]);
    ctx.changed();
  }
  // The thought shows the food in its colours, and then the animal goes back.
  function think(id) {
    if (S.look !== id) return;
    const el = $(`[data-org="${id}"]`), food = nameOf(eats[id]);
    S.look = ''; el.classList.add('leave'); ctx.sound('discover'); update(); ctx.toast(`${has(nameOf(id), '은', '는')} ${has(food, '을', '를')} 먹어. 먹이가 먼저 와 있어야 해.`);
    later(() => { el.classList.remove('leave'); paint(); }, 2400, true);
  }
  function answer(id) {
    if (id === 'source') { d.reason = 'source'; ctx.sound('discover'); ctx.finish(); return; }
    ctx.nudge('p09:why', [id === 'animals' ? '먹이와 살 곳이 없을 때 온 동물은 다시 떠났어. 맨 처음 고친 곳을 눌러 봐.' : '가만히 둔 물가는 더 더러워졌어. 맨 처음 고친 곳을 눌러 봐.', '우리가 맨 처음에 한 일이 뭐였지? 그곳을 눌러 봐.', '더러운 물을 어떻게 바꿨지? 맨 처음 고친 곳을 눌러 봐.']);
    S.look = 'why'; update();
  }
  function act(value) {
    if (view() === 'done' || performance.now() < busy) return;
    const [what, arg = ''] = value.split(':');
    if (what === 'go') { if (arg && d.selected.includes(arg)) return; S.place = arg; S.tool = ''; ctx.sound('pick'); update(); }
    else if (what === 'tool') { S.tool = S.tool === arg ? '' : arg; ctx.sound('pick'); update(); }
    else if (what === 'spot' && S.look) { const why = S.look === 'why'; S.look = ''; ctx.sound('discover'); pop($('.rd-pipe img')); update(); ctx.toast(why ? '여기에 거름망을 놓았지? 그 뒤에 물과 언덕이 어떻게 달라졌어?' : '여기서 더러운 물이 계속 나와. 무엇을 놓으면 걸러질까?'); }
    else if (what === 'think') think(arg);
    else if (what === 'spot') { if (S.tool) useTool(S.tool); else { pop($('.rd-tools')); ctx.toast('아래에서 도구를 먼저 골라 봐.'); } }
    else if (what === 'litter') pick(Number(arg));
    else if (what === 'hole') plant(Number(arg));
    else if (what === 'sapling') { const i = S.holes.indexOf(0); if (i >= 0) plant(i, false); }
    else if (what === 'call') call(arg);
    else if (what === 'why') answer(arg);
  }
  // Dropped with a finger: the whole scene catches tools, saplings and callers; litter only counts in the basket.
  function drop(item, group) {
    if (view() === 'done' || performance.now() < busy) return;
    const [what, arg] = item.split(':');
    if (what === 'tool') useTool(arg);
    else if (what === 'litter' && group === 'basket') { looks.dropped = true; pick(Number(arg)); looks.dropped = false; }
    else if (what === 'sapling') { const i = group.startsWith('hole:') ? Number(group.slice(5)) : S.holes.indexOf(0); if (i >= 0) plant(i, false); }
    else if (what === 'call') call(arg);
  }
  if (allBack(d)) S.asked = true;
  root.classList.add('rd-still'); paint();
  // Left in the short pause between the last litter (or the last watering) and the healing: the place heals on the way back in.
  if (S.litter.size === litter.length && !d.selected.includes('clean')) heal('clean');
  else if (S.holes.every(n => n === 2) && !d.selected.includes('trees')) heal('trees');
  const seen = new ResizeObserver(() => camera(view())); seen.observe(scene);
  if (!still) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('rd-still')));
  return { act, drop, get busy() { return performance.now() < busy || !!looks.heal; }, dispose() { timers.forEach(clearTimeout); seen.disconnect(); document.querySelectorAll('.rd-fly').forEach(e => e.remove()); } };
}
