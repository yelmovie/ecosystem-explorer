// 2026-11-30 map upgrade (14 생명의 그물 지도, ideas 1+4+7). Pure decoration over the existing map:
// food-web ropes from the plaza to each place (broken until its chapter is done), dry zones that come back to colour
// with a golden wave, animals that return to restored zones, and one plaza decoration once every card is owned.
// Never a learning input, never a hit on a real organism, never written to the save: everything is derived from
// chapterDone() and the existing mapHits record.
import { W, H, door, routeLine } from './map-path.js';
import { chapterDone } from './engine.js';
import { chapters } from './data.js';
import { ownedRewardCards } from './map-reward-cards.js';

const AW = 1672, AH = 941; // ecology-map-v3.webp art pixels
const art = ([x, y]) => ({ x: x / AW * W, y: y / AH * H });
const at = p => `left:${(p.x / W * 100).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%`;
export const doorPosition = i => ({ left: door(i).x / W * 100, top: door(i).y / H * 100 });

// Soft zone around each place, in art pixels: centre x, y and radii.
const ZONES = [[250, 580, 340, 270], [520, 180, 340, 240], [1220, 250, 400, 250], [1390, 640, 330, 260], [810, 780, 340, 220]];
// Animals that come back once a zone is restored: [sprite, art x, art y (feet), width in % of the map].
const img = name => name === 'frog' ? './assets/learning-v2/frog.webp' : `./assets/map-web/${name}.webp`;
const CRITTERS = [
  [['frog', 175, 700, 2.2], ['dragonfly', 115, 600, 3.2]],
  [['butterfly', 470, 305, 2.7]],
  [['fish', 1290, 420, 2.5], ['squirrel', 1480, 330, 2.5]],
  [['heron', 1455, 735, 2.5], ['dragonfly', 1580, 625, 2.8]],
  [['butterfly', 610, 765, 2.5]],
];
const DECO = art([700, 580]); // open grass below-left of the plaza, clear of the walkways
const BROKEN = '38 24 38 0', WHOLE = '50 0 50 0';
const ease = t => 1 - (1 - t) ** 3;
const clamp = t => Math.max(0, Math.min(1, t));

export function mountWeb(root, { state, restoredSites = [], reduced = false, sound = () => {} }) {
  const world = root.querySelector('.map-world'), landscape = world.querySelector('.map-landscape'), canvas = world.querySelector('#map-canvas');
  const done = chapters.map((_, i) => chapterDone(state, i)), all = done.every(Boolean);
  const fresh = new Set(reduced ? [] : restoredSites.filter(i => done[i]));
  const timers = [];
  let raf = 0, gone = false;

  // 1. Dry layer: a sepia "color" blend over the landscape, with holes where life has come back.
  const dry = document.createElement('canvas');
  dry.className = 'web-dry'; dry.width = W; dry.height = H; dry.setAttribute('aria-hidden', 'true');
  (landscape || canvas).after(dry);
  const dc = dry.getContext('2d');
  function paintDry(p) {
    const amount = i => !done[i] ? 0 : fresh.has(i) ? ease(p) : 1;
    const whole = !all ? 0 : fresh.size ? ease(clamp(p * 1.4 - .4)) : 1;
    dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, W, H);
    if (whole >= 1) return;
    dc.fillStyle = 'rgba(152,128,88,.74)'; dc.fillRect(0, 0, W, H);
    dc.globalCompositeOperation = 'destination-out';
    dc.save(); dc.scale(W / AW, H / AH);
    const hole = (x, y, rx, ry, k) => {
      if (k <= 0) return;
      dc.save(); dc.translate(x, y); dc.scale(1, ry / rx);
      const r = rx * (.25 + .75 * k), g = dc.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.62, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      dc.fillStyle = g; dc.beginPath(); dc.arc(0, 0, r, 0, Math.PI * 2); dc.fill(); dc.restore();
    };
    hole(814, 469, 150, 95, .55); // the shared plaza is never fully dry
    ZONES.forEach(([x, y, rx, ry], i) => hole(x, y, rx, ry, amount(i)));
    dc.restore();
    if (whole > 0) { dc.fillStyle = `rgba(0,0,0,${whole})`; dc.fillRect(0, 0, W, H); }
  }

  // 2. Food-web ropes along each walkway; a broken rope ties itself when its place is restored.
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'web-ropes'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<defs>' + chapters.map((_, i) => `<mask id="web-mask-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="web-mask" pathLength="100" d="${line(i)}"/></mask>`).join('') + '</defs>'
    + chapters.map((_, i) => `<g class="web-rope" data-rope="${i}"><g mask="url(#web-mask-${i})"><path class="web-rope-shade" d="${line(i)}"/><path class="web-rope-core" d="${line(i)}"/>\
<path class="web-rope-twist" d="${line(i)}"/></g><g class="web-knots"></g><g class="web-fray"></g></g>`).join('');
  canvas.after(svg);
  const ropes = chapters.map((_, i) => svg.querySelector(`[data-rope="${i}"]`)), masks = [...svg.querySelectorAll('.web-mask')];
  ropes.forEach((rope, i) => {
    const path = rope.querySelector('.web-rope-core'), len = path.getTotalLength(), point = f => path.getPointAtLength(len * f);
    rope.querySelector('.web-knots').innerHTML = [.2, .5, .8].map(f => { const p = point(f);
      return `<g class="web-knot${f === .5 ? ' web-knot-mid' : ''}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle r="5.6"/><path d="M-3.3-2 3.3 2M-3.3 2 3.3-2"/></g>`; }).join('');
    rope.querySelector('.web-fray').innerHTML = [.38, .62].map((f, k) => { const p = point(f), q = point(f + (k ? .03 : -.03)), a = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
      return `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(0)})"><path d="M0 0l6-4M0 0l7 0M0 0l6 4"/></g>`; }).join('');
    const whole = done[i] && !fresh.has(i);
    rope.classList.toggle('is-broken', !whole);
    masks[i].style.strokeDasharray = whole ? WHOLE : BROKEN;
  });

  // 3. Animals in restored zones, with a small repeating motion each.
  const crew = document.createElement('div');
  crew.className = 'web-critters'; crew.setAttribute('aria-hidden', 'true');
  crew.innerHTML = CRITTERS.flatMap((list, i) => done[i] ? list.map(([name, x, y, w], k) =>
    `<img class="web-critter web-${name}${fresh.has(i) ? ' is-away' : ''}" data-zone="${i}" src="${img(name)}" alt="" draggable="false" style="${at(art([x, y]))};width:${w}%;--delay:${(i * 1.7 + k * 2.3).toFixed(1)}s">`) : []).join('');
  svg.after(crew);

  // 4. The completed-guide decoration beside the plaza (all five cards owned).
  let deco = null;
  function sync(live = true) {
    if (deco || !ownedRewardCards(state.mapHits).every(Boolean)) return;
    deco = document.createElement('img');
    deco.className = 'web-deco' + (live && !reduced ? ' is-new' : '');
    deco.src = img('pedestal'); deco.alt = ''; deco.draggable = false; deco.setAttribute('aria-hidden', 'true');
    deco.style.cssText = at(DECO);
    crew.append(deco);
  }
  sync(false);

  // Restoration of a place just finished: wave from its door, rope ties, colour flows back, animals arrive.
  const wave = i => { const p = door(i);
    for (const k of [0, 1]) { const ring = document.createElement('span'); ring.className = 'web-wave'; ring.style.cssText = at(p) + `;animation-delay:${k * .22}s`; crew.append(ring);
      timers.push(setTimeout(() => ring.remove(), 1800)); } };
  if (fresh.size) {
    timers.push(setTimeout(() => fresh.forEach(wave), 180));
    timers.push(setTimeout(() => {
      fresh.forEach(i => { ropes[i].classList.remove('is-broken'); masks[i].style.strokeDasharray = WHOLE; });
      sound();
    }, 650));
    timers.push(setTimeout(() => crew.querySelectorAll('.is-away').forEach(el => el.classList.remove('is-away')), 1350));
    let start = null;
    const frame = t => { if (gone) return; start ??= t; const p = clamp((t - start - 200) / 1300); paintDry(p); if (p < 1) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
  } else paintDry(1);

  return {
    sync,
    dispose() { gone = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); },
  };
}

function line(i) {
  return routeLine(i).map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
}
