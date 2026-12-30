// P10 「유리 속 생태계」 (2026-12-25, replaces the three design tabs and the test buttons). One glass dome, one thing to do
// at a time: wake it with light, water and soil, put a food chain in, shake it (the grasshopper jumps out and the chain
// empties), put more food paths in, shake it again (it holds), then prop it up with what people can do.
// Saved: d.elements, d.edges (always the pairs in the glass), d.spots (where the child put them; light: the deal), d.trials, d.shock, d.strategies.
import { foodEdges, organisms, stagePredictions } from './data.js';
import { garden, gardenStep, hungry, leavesWithout, linkFood } from './engine.js';
import { specimenArt } from './visuals.js';

const living = [...garden.chain, ...garden.friends];
const junk = [['bag', '비닐봉지'], ['can', '깡통'], ['bottle', '물병'], ['wrapper', '과자 봉지']];
const names = { plants: '풀', fungi: '버섯', light: '햇빛', water: '물', soil: '흙', ...Object.fromEntries(junk) };
const nameOf = id => names[id] || organisms.find(o => o.id === id).name;
const has = (word, yes, no) => word + ((word.charCodeAt(word.length - 1) - 0xAC00) % 28 ? yes : no);
const art = id => junk.some(([j]) => j === id) ? `<img src="./assets/web/restore-${id}.webp" alt="" decoding="async" draggable="false">` : specimenArt(id);
// Cards in the order they lie in the tray: never the order of the answer. Every new game is dealt again: which two pieces of
// rubbish are mixed in, and the order of all cards. The number of the deal is kept in d.spots.light (light has no place of its
// own), so a half-done save opens on the same cards; a save without it keeps the first arrangement, deal 0.
export function deal(n = 0) {
  if (!n) return { world: ['bag', 'soil', 'light', 'can', 'water'], chain: ['frog', 'plants', 'snake', 'grasshopper'], friends: ['sparrow', 'caterpillar', 'fungi'], care: ['dump', 'source', 'habitat', 'logging'] };
  let seed = Math.round(n) * 7919;
  const mix = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { seed = seed * 48271 % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chain = mix(garden.chain);
  return { world: mix([...garden.world, ...mix(junk.map(([id]) => id)).slice(0, 2)]), chain: chain.join() === garden.chain.join() ? chain.reverse() : chain, friends: mix(garden.friends), care: mix(deeds.map(([id]) => id)) };
}
// Where a tapped card lands, in % of the picture. A dragged one stays where the child lets go.
const home = { plants: [13, 60], grasshopper: [32, 48], caterpillar: [32, 79], frog: [57, 66], sparrow: [54, 36], snake: [84, 55], fungi: [10, 82] };
const deeds = [
  ['dump', '더러운 물 버리기', '<img src="./assets/learning-v3/cause-dump.webp" alt="" draggable="false">'],
  ['source', '더러운 물 막기', '<img src="./assets/web/restore-filter.webp" alt="" draggable="false">'],
  ['habitat', '살 곳 지키기', specimenArt('habitat')],
  ['logging', '나무 모두 베기', '<img src="./assets/learning-v3/cause-logging.webp" alt="" draggable="false">'],
];
const guessPics = { web: ['caterpillar', 'grasshopper'], many: ['grasshopper', 'grasshopper', 'grasshopper'], strong: ['snake'] };

// 도토 reads these aloud (voice-lines.js: garden-p10-<key>), so the words on the screen and the voice are one text.
export const gardenLines = {
  spit: '퉤! 쓰레기는 생물에게 필요 없어!',
  wake: '빛과 물과 흙이 모였어. 이제 생물이 살 수 있어!',
  plants: '풀이 자랐어! 햇빛으로 양분을 만들어.',
  linked: '먹이 길이 뱀까지 이어졌어! 유리를 흔들어 봐.',
  out: '어! 메뚜기가 뛰쳐나갔어!',
  fall: '먹이 길이 한 줄이라 모두 떠났어!',
  ask: '메뚜기가 없어도 버티려면 어떻게 할까?',
  try: '정말 그럴까? 친구를 더 넣고 시험해 보자!',
  fungi: '버섯이 죽은 나무를 분해해. 흙이 기름져서 풀이 쑥 자랐어!',
  more: '참새도 메뚜기를 먹어. 다른 먹이가 있어야 해!',
  hold: '버텼어! 먹이 길이 여러 갈래라 괜찮아.',
  tilt: '생태계가 기울었어! 사람이 할 일로 받쳐 줘.',
  dump: '더러운 물이 들어오면 개구리가 살기 어려워.',
  logging: '나무를 모두 베면 새가 살 곳을 잃어.',
  prop: '한쪽을 받쳤어! 하나 더 찾아봐.',
  done: '완성! 여러 먹이 길과 사람의 돌봄이 생태계를 지켰어.',
};
// The two deeper hints of each step (hint-p10-<step>-1, -2).
export const gardenHints = {
  world: ['풀이 자라려면 무엇이 있어야 할까?', '밝게 비추는 것, 마시는 것, 뿌리내릴 곳을 찾아봐.'],
  chain: ['물음표가 뜬 동물이 배고파. 무엇을 먹고 살까?', '풀은 누가 먹을까? 그 동물은 또 누가 먹을까?'],
  first: ['유리를 잡고 왼쪽, 오른쪽으로 움직여 봐. 「흔들기」를 눌러도 돼.', '누가 뛰쳐나가는지, 그다음에 누가 떠나는지 잘 봐.'],
  friends: ['먹이가 하나뿐이면 그것이 사라질 때 떠나. 먹이를 여러 가지로 만들어 줘.', '개구리와 참새는 메뚜기 말고 무엇을 먹을 수 있을까?'],
  care: ['물가를 되살릴 때 한 일을 떠올려 봐. 무엇을 막고, 무엇을 지켰지?', '물을 맑게 하는 일과 살 곳을 지키는 일을 찾아봐.'],
};
// answered, look (2026-12-26): before the second shake the child finds in the glass what the frog and the sparrow eat without the
// grasshopper. After a wrong try the choices stay shut until `look` has been pressed: 'glass' (what is still missing in it),
// 'frog' / 'sparrow' (whom the bad deed hurts), 'arrows' (either of the two, for the food paths that reach it).
export const session = { draft: null, guessed: false, quake: false, answered: false, look: '' };
export const asking = (d, at = session) => gardenStep(d) === 'shake' && !(at.draft === d && at.answered);
const question = '메뚜기가 없으면 개구리와 참새는 무엇을 먹을까?', eaters = '.gg-org[data-org="frog"],.gg-org[data-org="sparrow"]';
const guessing = (d, at) => gardenStep(d) === 'friends' && !(at.draft === d && at.guessed) && !garden.friends.some(id => d.elements.includes(id));

// The next useful touch: the guide line shows it, and the teacher's auto-play presses `play` (never an answer).
export function gardenMove(d, at = session) {
  const cards = '.gg-cards .gg-card:not([hidden])', put = ids => `put:${ids.find(id => !d.elements.includes(id))}`;
  if (at.draft === d && at.quake) return { text: '유리 속을 잘 봐!', selector: '' };
  if (at.draft === d && at.look) return at.look === 'glass' ? { text: '유리를 눌러 속을 들여다봐.', selector: '.gg-look', pause: '유리 속을 볼 차례' }
    : at.look === 'arrows' ? { text: '개구리나 참새를 눌러 먹이 길을 봐.', selector: eaters, pause: '먹이 길을 볼 차례' }
    : { text: `${has(nameOf(at.look), '을', '를')} 눌러 살펴봐.`, selector: `.gg-org[data-org="${at.look}"]`, pause: '생물을 살펴볼 차례' };
  if (asking(d, at)) return { text: '유리 속에서 찾아 눌러 봐.', selector: '.gg-org.here', group: true, pause: '무엇을 먹을지 찾을 차례' };
  if (guessing(d, at)) return { text: gardenLines.ask, selector: '.gg-guess .gg-card', group: true, pause: '예상을 고를 차례' };
  switch (gardenStep(d)) {
    case 'world': return { text: '생물이 살려면 무엇이 필요할까? 유리 속에 넣어 봐.', selector: cards, group: true, pause: '필요한 것을 고를 차례' };
    case 'chain': return { text: hungry(d).length ? '배고픈 동물이 있어! 먹이를 넣어 줘.' : '생물을 원하는 곳에 놓아 봐.', selector: cards, group: true, play: put(garden.chain) };
    case 'first': return { text: '유리를 좌우로 흔들어 봐! 무슨 일이 생길까?', selector: '.gg-shake', play: 'shake' };
    case 'friends': return { text: '친구를 더 넣어 먹이 길을 늘려 봐.', selector: cards, group: true, play: put(garden.friends) };
    case 'shake': return { text: '다시 흔들어 봐! 이번에는 버틸까?', selector: '.gg-shake', play: 'shake' };
    case 'care': return { text: gardenLines.tilt, selector: '.gg-care .gg-card:not([hidden])', group: true, pause: '사람이 할 일을 고를 차례' };
    default: return { text: '완성! 튼튼한 생태계를 만들었어.', selector: '[data-action="final-finish"]', pause: '완성한 생태계' };
  }
}

// Like the river of p09: all of it is in the page from the start and paint() turns parts on and off.
export function gardenView(finishButton) {
  const press = (value, cls, body, label, more = '') => `<button type="button" class="${cls}" data-action="garden" data-value="${value}" aria-label="${label}" ${more}>${body}</button>`;
  const pic = (name, cls) => `<img class="gg-pic ${cls}" src="./assets/web/garden-${name}.webp" alt="" width="1200" height="800" draggable="false">`;
  const guess = stagePredictions.p10;
  return `<div class="gg" data-view="world"><div class="gg-side">\
<div class="gg-tray gg-cards" role="group" aria-label="유리 속에 넣을 것">${[...junk.map(([id]) => id), ...garden.world, ...living].map(id => press(`put:${id}`, 'gg-card', `${art(id)}<b>${nameOf(id)}</b>`, `${nameOf(id)} 넣기`, `data-drag="gg" data-item="put:${id}"`)).join('')}</div>\
<div class="gg-tray gg-guess" role="group" aria-label="${guess.ask}">${guess.options.map(([key, text]) => press(`guess:${key}`, 'gg-card', `<span>${guessPics[key].map(art).join('')}</span><b>${text}</b>`, text)).join('')}</div>\
<p class="gg-ask" hidden>${question}</p>\
<div class="gg-tray gg-care" role="group" aria-label="사람이 하는 일">${deeds.map(([id, name, picture]) => press(`care:${id}`, 'gg-card', `${picture}<b>${name}</b>`, name, `data-drag="gg" data-item="care:${id}"`)).join('')}</div>\
${press('shake', 'gg-shake', '<svg viewBox="0 0 120 48" aria-hidden="true"><path d="M30 8 12 24 30 40M90 8 108 24 90 40"/><circle cx="60" cy="24" r="15"/></svg><b>흔들기</b>', '유리를 좌우로 흔들기')}<div class="gg-end">${finishButton}</div></div>\
<div class="gg-stage"><div class="gg-stand" data-drop="gg" data-group="dome"><div class="gg-legs" aria-hidden="true"><span></span><span></span></div><div class="gg-tilt"><div class="gg-swing"><img class="gg-base" src="./assets/web/garden-base.webp" alt="" draggable="false">\
<div class="gg-dome"><div class="gg-world" role="img" aria-label="유리 속 작은 세상">${pic('bare', '')}${pic('soil', 'gg-sky')}${pic('soil', 'gg-earth')}${pic('soil', 'gg-pond')}${pic('alive', 'gg-green')}<i class="gg-dark"></i><i class="gg-rays"></i><i class="gg-murk"></i></div>\
<div class="gg-life"><svg viewBox="0 0 150 100" aria-hidden="true"><defs><marker id="gg-tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M1 1 9 5 1 9Z"/></marker></defs>${foodEdges.map(e => `<g data-edge="${e}"><path/><path marker-end="url(#gg-tip)"/></g>`).join('')}</svg>\
${living.map(id => press(`pet:${id}`, 'gg-org', `<span class="gg-think" aria-hidden="true"></span>${specimenArt(id)}`, nameOf(id), `data-org="${id}" data-drag="gg" data-item="put:${id}"`)).join('')}</div>\
${press('look', 'gg-look', '', '유리 속 들여다보기', 'hidden')}<i class="gg-glass"></i><span class="gg-storm" aria-hidden="true">${'<i></i>'.repeat(9)}</span><span class="gg-pull" aria-hidden="true"><i>◀</i><i>▶</i></span></div></div></div></div></div></div>`;
}

const woke = { light: '빛이 들어왔어!', water: '연못에 물이 찼어!', soil: '흙이 깔렸어! 풀이 뿌리를 내릴 수 있어.' };

export function mountGarden(root, ctx) {
  if (!root) return null;
  const d = ctx.draft, S = session, $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], timers = new Set();
  if (S.draft !== d) Object.assign(S, { draft: d, guessed: false, answered: false, look: '' });
  S.quake = false;
  if (ctx.guessed) S.guessed = true;
  if (!d.elements.length && !d.spots.light) d.spots.light = [1 + Math.floor(Math.random() * 99), 0];
  const trays = deal(d.spots.light?.[0]);
  for (const id of [...trays.world, ...trays.chain, ...trays.friends]) $('.gg-cards').append($(`.gg-card[data-value="put:${id}"]`));
  for (const id of trays.care) $('.gg-care').append($(`[data-value="care:${id}"]`));
  const still = ctx.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dome = $('.gg-dome'), life = $('.gg-life'), swing = $('.gg-swing'), stage = $('.gg-stage');
  let busy = false, gone = [];
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (root.isConnected) fn(); }, ms); timers.add(t); };
  const org = id => $(`.gg-org[data-org="${id}"]`), at = id => d.spots[id] || home[id];
  const tell = (key, wrong) => { ctx.toast(gardenLines[key], wrong); ctx.say(`garden-p10-${key}`); };
  const pop = el => { if (!still) el?.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.08)' }, { transform: 'none' }, { transform: 'translateY(-8%)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); };
  const view = () => S.quake ? 'quake' : guessing(d, S) ? 'guess' : asking(d, S) ? 'ask' : gardenStep(d);
  const cards = () => trays[view()]?.filter(id => !d.elements.includes(id)) || [];
  const canShake = () => !busy && (['first', 'shake', 'done'].includes(view()) || view() === 'friends' && garden.friends.some(id => d.elements.includes(id)));

  function wire(edge) { // from the eaten to the eater, bowed a little, clear of both pictures
    const [[ax, ay], [bx, by]] = edge.split('>').map(id => [at(id)[0] * 1.5, at(id)[1]]), len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len, r = Math.min(9, len * .3);
    return `M${ax + ux * r} ${ay + uy * r}Q${(ax + bx) / 2 + uy * len * .1} ${(ay + by) / 2 - ux * len * .1} ${bx - ux * (r + 1.5)} ${by - uy * (r + 1.5)}`;
  }
  function paint() {
    const v = view(), held = root.contains(document.activeElement) && document.activeElement, inside = id => d.elements.includes(id), show = (s, yes) => { $(s).hidden = !yes; };
    root.dataset.view = v; root.dataset.murk = { frog: 'dump', sparrow: 'logging' }[S.look] || '';
    for (const id of garden.world) root.classList.toggle(id, inside(id));
    root.classList.toggle('green', inside('plants')); root.classList.toggle('rich', inside('fungi'));
    root.style.setProperty('--px', `${at('plants')[0]}%`); root.style.setProperty('--py', `${at('plants')[1]}%`);
    const lost = S.quake ? [] : hungry(d);
    for (const id of living) {
      const el = org(id), [x, y] = at(id);
      el.style.left = `${x}%`; el.style.top = `${y}%`; el.style.zIndex = Math.round(y);
      el.classList.toggle('here', inside(id)); el.classList.toggle('away', gone.includes(id)); el.disabled = !inside(id) || gone.includes(id);
      if (S.look && inside(id) && !(S.look === 'arrows' ? ['frog', 'sparrow'] : [S.look]).includes(id)) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
      if (!S.quake) think(id, lost.includes(id) ? 'want' : v === 'ask' && ['frog', 'sparrow'].includes(id) ? 'ask' : '');
    }
    for (const el of all('[data-edge]')) {
      const [a, b] = el.dataset.edge.split('>'), on = d.edges.includes(el.dataset.edge);
      if (on) el.querySelectorAll('path').forEach(p => p.setAttribute('d', wire(el.dataset.edge)));
      el.classList.toggle('on', on && !gone.includes(a) && !gone.includes(b));
    }
    const tray = cards(), legs = d.strategies.filter(id => garden.care.includes(id));
    all('.gg-cards .gg-card').forEach(el => { el.hidden = !tray.includes(el.dataset.value.slice(4)); });
    all('.gg-care .gg-card').forEach(el => { el.hidden = legs.includes(el.dataset.value.slice(5)); });
    all('.gg-cards .gg-card,.gg-care .gg-card').forEach(el => { if (S.look) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled'); });
    show('.gg-ask', v === 'ask'); show('.gg-look', S.look === 'glass'); show('.gg-cards', tray.length); show('.gg-guess', v === 'guess'); show('.gg-care', v === 'care'); show('.gg-shake', canShake() && v !== 'done' || S.quake); show('.gg-end', v === 'done');
    $('.gg-shake').disabled = S.quake; dome.classList.toggle('ready', canShake() && v !== 'done');
    root.dataset.legs = v === 'care' ? legs.length : 2;
    all('.gg-legs span').forEach((el, i) => { const id = ['care', 'done'].includes(v) ? legs[i] || '' : 'plain'; if (el.dataset.leg !== id) { el.dataset.leg = id; el.innerHTML = deeds.find(([k]) => k === id)?.[2] || ''; } });
    if (held && (held.disabled || held.closest('[hidden]'))) all('.gg-side button:not(:disabled)').find(b => !b.closest('[hidden]'))?.focus({ preventScroll: true });
  }
  const update = () => { paint(); ctx.changed(); };
  // The bubble over an animal. want: what it looks for, lost: what it just lost, other: what it eats instead.
  function think(id, mood) {
    const el = org(id), food = { want: { grasshopper: 'plants', caterpillar: 'plants', frog: 'grasshopper', sparrow: 'grasshopper', snake: 'frog' }[id], lost: d.edges.filter(e => e.endsWith(`>${id}`)).map(e => e.split('>')[0]).find(f => gone.includes(f)), other: 'caterpillar', ask: 'grasshopper' }[mood];
    if ((el.dataset.mood || '') === mood) return;
    el.dataset.mood = mood; el.querySelector('.gg-think').innerHTML = mood && food ? `${specimenArt(food)}<b>${{ want: '?', lost: '✕', other: '', ask: '✕' }[mood]}</b>` : '';
  }

  function put(id, spot) {
    if (living.includes(id) && d.elements.includes(id)) { if (spot) { place(id, spot); update(); } return; } // moved inside the glass
    if (!cards().includes(id)) return;
    if (junk.some(([j]) => j === id)) { spit(id); return; }
    const before = hungry(d);
    d.elements.push(id); linkFood(d);
    if (living.includes(id)) { place(id, spot || home[id]); org(id).classList.add('land'); }
    const fed = before.filter(x => !hungry(d).includes(x)), step = view();
    ctx.sound(garden.world.includes(id) ? 'discover' : 'connect'); update();
    if (id === 'fungi') pop(org('plants')); fed.forEach(x => pop(org(x)));
    const food = foodEdges.filter(e => e.endsWith(`>${id}`)).map(e => e.split('>')[0]).find(f => d.elements.includes(f));
    const line = step === 'chain' && garden.world.includes(id) ? 'wake' : step === 'first' ? 'linked' : id;
    if (gardenLines[line]) tell(line);
    else ctx.toast(woke[id] || (fed.length ? `${fed.map(nameOf).join('와 ')}의 먹이가 생겼어!` : food ? `${has(nameOf(id), '이', '가')} ${has(nameOf(food), '을', '를')} 찾았어!` : `${has(nameOf(id), '이', '가')} 배고파. 무엇을 먹을까?`));
  }
  // Kept inside the glass and off the others; only the sparrow may stay in the sky.
  function place(id, [x, y]) {
    let p = [Math.max(9, Math.min(91, x)), Math.max(id === 'sparrow' ? 24 : 46, Math.min(86, y))];
    for (const other of d.elements.filter(o => o !== id && living.includes(o))) {
      const [ox, oy] = at(other), dx = (p[0] - ox) * 1.5, dy = p[1] - oy, far = Math.hypot(dx, dy);
      if (far < 17) { const k = 17 / (far || 1); p = [Math.max(9, Math.min(91, ox + (dx || 1) * k / 1.5)), Math.max(24, Math.min(86, oy + dy * k))]; }
    }
    d.spots[id] = p.map(n => Math.round(n * 10) / 10);
  }
  function spit(id) { // rubbish: the glass throws it back
    const fly = document.createElement('span'); fly.className = 'gg-spit'; fly.innerHTML = art(id); dome.append(fly);
    busy = true; swing.classList.add('cough'); later(() => { fly.remove(); swing.classList.remove('cough'); busy = false; paint(); }, still ? 500 : 1300);
    S.look = 'glass'; ctx.nudge('p10:world', [gardenLines.spit]); ctx.say('garden-p10-spit'); update();
  }
  // What the pressed creature shows: the harm of a bad deed, or the food paths that reach the frog and the sparrow.
  function pet(id) {
    pop(org(id)); ctx.sound('pick');
    if (S.look === id) { S.look = ''; update(); ctx.toast(id === 'frog' ? '개구리가 사는 물이 더러워졌어. 물을 지키려면 무엇을 해야 할까?' : '참새가 앉을 나무가 없어졌어. 살 곳을 지키려면 무엇을 해야 할까?'); return; }
    if (view() !== 'ask') return;
    if (['frog', 'sparrow'].includes(id)) {
      S.look = ''; update(); all('.strong').forEach(el => el.classList.remove('strong')); all(`[data-edge$=">${id}"]`).forEach(el => el.classList.add('strong'));
      ctx.toast(`${nameOf(id)}에게 오는 화살표를 봐. 어디에서 와?`); return;
    }
    all('.strong').forEach(el => el.classList.remove('strong'));
    if (id === 'caterpillar') { S.answered = true; ctx.sound('discover'); update(); ctx.toast('애벌레가 있었네! 이제 유리를 다시 흔들어 봐. 정말 버틸까?'); return; }
    S.look = 'arrows'; ctx.nudge('p10:ask', [id === 'grasshopper' ? '메뚜기가 없을 때를 생각해 봐. 개구리나 참새를 눌러 먹이 길을 봐.' : `이 먹이그물에서 개구리와 참새는 ${has(nameOf(id), '을', '를')} 먹지 않아. 둘 가운데 하나를 눌러 봐.`]); update();
  }
  function peek() { // the first thing that is still missing, as it looks from outside
    S.look = ''; ctx.sound('discover'); update();
    ctx.toast({ light: '유리 속이 캄캄해. 무엇이 있어야 환해질까?', water: '땅이 바싹 말랐어. 무엇이 있어야 촉촉해질까?', soil: '바닥이 딱딱해. 풀은 어디에 뿌리를 내릴까?' }[garden.world.find(id => !d.elements.includes(id))]);
  }

  function shake() {
    if (!canShake()) return;
    const waves = leavesWithout(d, 'grasshopper'), from = view(), steps = [];
    if (from !== 'done') {
      d.trials.push(waves.length ? `흔들기: ${waves.flat().map(nameOf).join(', ')} 떠남` : '흔들기: 모두 버팀'); d.trials.splice(0, d.trials.length - 30);
      if (from === 'shake') d.shock = true; // every friend is in, so it holds
    }
    busy = S.quake = true; root.classList.add('shaking'); ctx.sound('experiment'); update();
    steps.push([1300, () => { root.classList.remove('shaking'); gone = ['grasshopper']; paint(); ctx.sound('pick'); tell('out'); }]);
    for (const wave of waves) {
      steps.push([1800, () => { wave.forEach(id => think(id, 'lost')); ctx.toast(`${wave.map(nameOf).join('와 ')}의 먹이가 없어졌어.`); ctx.sound('error'); }]);
      steps.push([1300, () => { gone = [...gone, ...wave]; paint(); }]);
    }
    if (waves.length) steps.push([1100, () => tell(d.elements.includes('sparrow') ? 'more' : 'fall', true)]);
    else {
      steps.push([2000, () => { const eat = ['frog', 'sparrow'].filter(id => d.elements.includes(id)); eat.forEach(id => { think(id, 'other'); pop(org(id)); $(`[data-edge="caterpillar>${id}"]`).classList.add('strong'); }); ctx.sound('discover'); ctx.toast(`${has(eat.map(nameOf).join('와 '), '은', '는')} 애벌레를 먹으면 돼!`); }]);
      steps.push([2200, () => { root.classList.add('glow'); ctx.sound('success'); tell('hold'); }]);
    }
    // 「버텼어!」 is 4.2 s long and gives the reason, so the jar tilts only after it has been heard.
    steps.push([waves.length ? 3400 : 4600, () => {
      gone.forEach(id => org(id).classList.add('land')); gone = []; S.quake = busy = false; root.classList.remove('glow'); living.forEach(id => think(id, '')); all('.strong').forEach(el => el.classList.remove('strong')); update();
      if (view() === 'guess') ctx.say('garden-p10-ask'); // the guide line shows the same words
      if (view() === 'care') {
        const prompt = () => { if (root.isConnected) { ctx.sound('error'); ctx.say('garden-p10-tilt'); } };
        if (!ctx.reviewTest?.(prompt)) prompt();
      }
    }]);
    let t = 0; for (const [wait, run] of steps) later(run, t += wait);
  }
  function care(id) {
    if (view() !== 'care' || d.strategies.includes(id)) return;
    if (!garden.care.includes(id)) { S.look = id === 'dump' ? 'frog' : 'sparrow'; ctx.nudge('p10:care', [gardenLines[id]]); ctx.say(`garden-p10-${id}`); update(); return; } // it stays that way until the hurt animal is pressed
    d.strategies.push(id); ctx.sound('connect'); update();
    if (view() === 'done' && ctx.finish) { ctx.finish(); return; }
    if (view() === 'done') { root.classList.add('glow'); later(() => { ctx.sound('success'); tell('done'); }, 700); later(() => root.classList.remove('glow'), 4200); }
    else tell('prop');
  }
  function act(value) {
    if (busy && value !== 'look') return;
    const [what, arg = ''] = value.split(':');
    if (what === 'put') put(arg);
    else if (what === 'pet') pet(arg);
    else if (what === 'look') peek();
    else if (what === 'shake') shake();
    else if (what === 'care') care(arg);
    else if (what === 'guess' && view() === 'guess') { S.guessed = true; ctx.guess(arg); ctx.sound('pick'); update(); tell('try'); }
  }
  function drop(item, _group, point) {
    if (busy) return;
    const [what, arg] = item.split(':'), r = life.getBoundingClientRect();
    if (what === 'put') put(arg, [(point[0] - r.left) / r.width * 100, (point[1] - r.top) / r.height * 100]);
    else if (what === 'care') care(arg);
  }

  // Take hold of the glass and move it left and right: four turns of the hand and it has been shaken.
  let grip = null;
  const letGo = () => { grip = null; swing.style.transform = ''; swing.classList.remove('held'); };
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || !canShake() || e.target.closest('.gg-org')) return;
    grip = { id: e.pointerId, x: e.clientX, turn: e.clientX, dir: 0, turns: 0 }; swing.classList.add('held'); stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!grip || e.pointerId !== grip.id) return;
    const dx = e.clientX - grip.x, move = e.clientX - grip.turn, lean = Math.max(-1, Math.min(1, dx / 160));
    if (!still) swing.style.transform = `translateX(${lean * 7}%) rotate(${lean * 6}deg)`;
    if (Math.sign(move) === grip.dir) grip.turn = e.clientX;
    else if (Math.abs(move) > 24) { grip.dir = Math.sign(move); grip.turn = e.clientX; grip.turns++; }
    if (grip.turns > 3) { letGo(); shake(); }
  });
  for (const kind of ['pointerup', 'pointercancel']) stage.addEventListener(kind, letGo);

  root.classList.add('gg-still'); paint();
  if (!still) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('gg-still')));
  return { act, drop, get busy() { return busy; }, dispose() { timers.forEach(clearTimeout); S.quake = false; } };
}
