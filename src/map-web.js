// 2026-11-30 map upgrade (14 생명의 그물 지도, ideas 1+4+7). Pure decoration over the existing map:
// ropes that clear as each place is restored, dry zones that come back to colour
// with a golden wave, animals that return to restored zones, and one plaza decoration once every card is owned.
// Never a learning input, never a hit on a real organism, never written to the save: everything is derived from
// chapterDone() and the existing mapHits record. Every visible piece is drawn artwork (assets/map-web);
// code only places it, moves it and adds light.
import { W, H, door, routeLine } from './map-path.js';
import { alongRoute } from './map-quest.js';
import { chapterDone } from './engine.js';
import { chapters } from './data.js';
import { ownedRewardCards } from './map-reward-cards.js';

const AW = 1672, AH = 941; // ecology-map-v3.webp art pixels
const art = ([x, y]) => ({ x: x / AW * W, y: y / AH * H });
const at = p => `left:${(p.x / W * 100).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%`;
const img = name => name === 'frog' ? './assets/learning-v2/frog.webp' : `./assets/map-web/${name}.webp`;
export const doorPosition = i => ({ left: door(i).x / W * 100, top: door(i).y / H * 100 });
export const nodeArt = { medal: i => img(`medal-${i}`), check: img('badge-check'), lock: img('badge-lock') };

// Soft zone around each place, in art pixels: centre x, y and radii.
const ZONES = [[250, 580, 340, 270], [520, 180, 340, 240], [1220, 250, 400, 250], [1390, 640, 330, 260], [810, 780, 340, 220]];
// Animals that come back once a zone is restored: [sprite, art x, art y (feet), width in % of the map].
const CRITTERS = [
  [['frog', 178, 702, 3], ['dragonfly', 112, 598, 4.4]],
  [['butterfly', 432, 290, 3.6]],
  [['fish', 1290, 428, 3.6], ['squirrel', 1482, 336, 3.4]],
  [['heron', 1455, 742, 3.4], ['dragonfly', 1340, 668, 3.8]],
  [['butterfly', 612, 770, 3.4]],
];
// Withered props that sit in a zone until it is restored: [sprite, art x, art y (base), width in % of the map].
const DRY = [
  [['dry-reeds', 205, 708, 4.2], ['dry-crack', 312, 694, 4.6], ['dry-grass', 462, 552, 3.2], ['dry-leaves', 548, 458, 3.4]],
  [['dry-sunflower', 764, 212, 3.2], ['dry-crack', 562, 280, 4], ['dry-grass', 286, 266, 3.2], ['dry-leaves', 750, 360, 3.4]],
  [['dry-shrub', 1402, 338, 4], ['dry-grass', 1292, 114, 3.4], ['dry-crack', 1474, 236, 4.6], ['dry-leaves', 1078, 258, 3.4]],
  [['dry-reeds', 1292, 730, 4.4], ['dry-crack', 1142, 696, 4.6], ['dry-grass', 1216, 508, 3.4], ['dry-reeds', 1562, 734, 4]],
  [['dry-shrub', 588, 806, 3.8], ['dry-crack', 906, 870, 4.6], ['dry-grass', 700, 876, 3.4], ['dry-leaves', 1012, 744, 3.4]],
];
const DECO = art([700, 584]); // open grass below-left of the plaza, clear of the walkways
const ROPE = 9.5, TILE = ROPE * 2.692; // rope thickness and one tile length (rope.webp is 210×78), in map units
const CUT = [.34, .66]; // a broken rope misses this middle part
const ease = t => 1 - (1 - t) ** 3;
const clamp = t => Math.max(0, Math.min(1, t));

// The part of a walkway between two fractions of its length, plus the direction at each end.
function piece(points, from, to) {
  const lens = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y)), total = lens.reduce((a, b) => a + b, 0);
  const spot = f => { let d = f * total; for (let i = 0; i < lens.length; i++) { if (d <= lens[i] || i === lens.length - 1) { const a = points[i], b = points[i + 1], t = Math.min(1, d / lens[i]);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, i, angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; } d -= lens[i]; } };
  const a = spot(from), b = spot(to);
  return { points: [a, ...points.slice(a.i + 1, b.i + 1), b], a, b, spot };
}
const strand = pts => pts.slice(1).map((p, i) => { const q = pts[i], len = Math.hypot(p.x - q.x, p.y - q.y), angle = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
  return len < .2 ? '' : `<g transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${angle.toFixed(1)})"><rect x="-1.5" y="${-ROPE / 2}" width="${(len + 3).toFixed(1)}" height="${ROPE}" fill="url(#web-rope-tile)"/></g>`; }).join('');
const stamp = (name, p, size, angle = 0, cls = '', dx = -size / 2) =>
  `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})"><image class="${cls}" href="${img(name)}" x="${dx}" y="${-size / 2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/></g>`;

// Only unfinished places keep ropes. A newly restored place briefly shows the two ends pulling away.
export function webRopes(done, fresh = new Set()) {
  return done.map((restored, i) => {
    if (restored && !fresh.has(i)) return '';
    const line = routeLine(i), near = piece(line, .07, CUT[0]), far = piece(line, CUT[1], .93);
    const gap = Math.hypot(far.a.x - near.b.x, far.a.y - near.b.y), fray = Math.min(ROPE * 3.4, gap * .45), knot = Math.min(ROPE * 3.8, gap * .9);
    const half = (part, anchor, tip, side, offset, loop) =>
      `<g class="web-rope-half" style="transform-origin:${anchor.x}px ${anchor.y}px">`
      + `<g class="web-rope-end">${strand(part.points)}</g>`
      + stamp(side, tip, fray, tip.angle, 'web-fray', fray * offset)
      + (gap > 40 ? stamp('knot', loop, knot, loop.angle, 'web-knot') : '') + '</g>';
    return `<g class="web-rope${restored ? ' is-untying' : ''}" data-rope="${i}">`
      + half(near, near.a, near.b, 'fray-r', -.08, near.spot(.2))
      + half(far, far.b, far.a, 'fray-l', -.92, far.spot(.8)) + '</g>';
  }).join('');
}

export function mountWeb(root, { state, restoredSites = [], reduced = false, sound = () => {} }) {
  const world = root.querySelector('.map-world'), landscape = world.querySelector('.map-landscape'), canvas = world.querySelector('#map-canvas');
  const done = chapters.map((_, i) => chapterDone(state, i)), all = done.every(Boolean);
  const fresh = new Set(reduced ? [] : restoredSites.filter(i => done[i]));
  const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let raf = 0, gone = false;

  // 1. Dry layers: a sepia "color" blend plus a thin dust haze over the landscape, with holes where life has come back.
  const layer = cls => { const c = document.createElement('canvas'); c.className = cls; c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true'); return c; };
  const dry = layer('web-dry'), dust = layer('web-dust');
  (landscape || canvas).after(dry, dust);
  function paintDry(p) {
    const amount = i => !done[i] ? 0 : fresh.has(i) ? ease(p) : 1;
    const whole = !all ? 0 : fresh.size ? ease(clamp(p * 1.4 - .4)) : 1;
    for (const [c, fill] of [[dry, 'rgba(146,118,78,.9)'], [dust, 'rgba(96,74,44,.2)']]) {
      const dc = c.getContext('2d');
      dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, W, H);
      if (whole >= 1) continue;
      dc.fillStyle = fill; dc.fillRect(0, 0, W, H);
      dc.globalCompositeOperation = 'destination-out';
      dc.save(); dc.scale(W / AW, H / AH);
      const hole = (x, y, rx, ry, k) => {
        if (k <= 0) return;
        dc.save(); dc.translate(x, y); dc.scale(1, ry / rx);
        const r = rx * (.25 + .75 * k), g = dc.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.62, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        dc.fillStyle = g; dc.beginPath(); dc.arc(0, 0, r, 0, Math.PI * 2); dc.fill(); dc.restore();
      };
      hole(814, 469, 150, 95, .5); // the shared plaza is never fully dry
      ZONES.forEach(([x, y, rx, ry], i) => hole(x, y, rx, ry, amount(i)));
      dc.restore();
      if (whole > 0) { dc.fillStyle = `rgba(0,0,0,${whole})`; dc.fillRect(0, 0, W, H); }
    }
  }

  // 2. Leave the original stone paths visible on a restored map, including on reload.
  const ropes = webRopes(done, fresh);
  let svg = null;
  if (ropes) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'web-ropes'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><pattern id="web-rope-tile" patternUnits="userSpaceOnUse" x="0" y="${-ROPE / 2}" width="${TILE}" height="${ROPE}"><image href="${img('rope')}" width="${TILE}" height="${ROPE}" preserveAspectRatio="none"/></pattern></defs>` + ropes;
    canvas.after(svg);
  }

  // The loose ends and sprout stay with the restored place when the map is revisited.
  world.querySelectorAll('.place-node.is-done').forEach(node => {
    const mark = document.createElement('img');
    mark.className = 'web-untied' + (fresh.has(Number(node.dataset.value)) ? ' is-new' : '');
    mark.src = img('untied'); mark.alt = ''; mark.draggable = false;
    node.querySelector('.place-name').append(mark);
  });

  // 3. Props, animals and effects share one layer above the ropes.
  const crew = document.createElement('div');
  crew.className = 'web-critters'; crew.setAttribute('aria-hidden', 'true');
  const sprite = (cls, name, zone, x, y, w, extra = '') => `<img class="${cls} web-${name}" data-zone="${zone}" src="${img(name)}" alt="" draggable="false" style="${at(art([x, y]))};width:${w}%;${extra}">`;
  crew.innerHTML = DRY.flatMap((list, i) => !done[i] || fresh.has(i) ? list.map(([name, x, y, w]) => sprite('web-prop', name, i, x, y, w)) : []).join('')
    + CRITTERS.flatMap((list, i) => done[i] ? list.map(([name, x, y, w], k) =>
      sprite(`web-critter${fresh.has(i) ? ' is-away' : ''}`, name, i, x, y, w, `--delay:${(i * 1.7 + k * 2.3).toFixed(1)}s`)) : []).join('');
  (svg || canvas).after(crew);

  // Small drawn pieces that fly out of a point and fade: sparkles and leaves.
  function burst(p, count, names = ['sparkle', 'sparkles', 'leaf-gold'], reach = 9) {
    if (reduced || gone) return;
    for (let k = 0; k < count; k++) {
      const bit = document.createElement('img'), a = (k / count + Math.random() * .08) * Math.PI * 2, r = reach * (.55 + Math.random() * .6);
      bit.className = 'web-bit'; bit.src = img(names[k % names.length]); bit.alt = '';
      bit.style.cssText = `${at(p)};--dx:${(Math.cos(a) * r * 10).toFixed(0)}%;--dy:${(Math.sin(a) * r * 10 - 40).toFixed(0)}%;--spin:${(Math.random() * 240 - 120).toFixed(0)}deg;animation-delay:${(Math.random() * .12).toFixed(2)}s`;
      crew.append(bit); later(() => bit.remove(), 1300);
    }
  }

  // 4. The completed-guide decoration beside the plaza (all five cards owned).
  let deco = null;
  function sync(live = true) {
    if (deco || !ownedRewardCards(state.mapHits).every(Boolean)) return;
    deco = document.createElement('img');
    deco.className = 'web-deco' + (live && !reduced ? ' is-new' : '');
    deco.src = img('pedestal'); deco.alt = ''; deco.draggable = false; deco.setAttribute('aria-hidden', 'true');
    deco.style.cssText = at(DECO);
    const glint = document.createElement('img');
    glint.className = 'web-deco-glint'; glint.src = img('sparkle'); glint.alt = ''; glint.style.cssText = at({ x: DECO.x + 6, y: DECO.y - 26 });
    crew.append(deco, glint);
    if (live) { later(() => burst(DECO, 12), 250); later(() => burst({ x: DECO.x, y: DECO.y - 14 }, 8, ['sparkle', 'leaf-green']), 700); }
  }
  sync(false);

  // Restoration of a place just finished, in stages: golden wave and sparkles from its door → withered props blow away
  // → the knots unravel and the path clears → colour flows back → animals arrive.
  const wave = i => { const p = door(i);
    for (const k of [0, 1, 2]) { const ring = document.createElement('span'); ring.className = 'web-wave'; ring.style.cssText = at(p) + `;animation-delay:${k * .2}s`; crew.append(ring); later(() => ring.remove(), 2000); }
    burst(p, 12); };
  if (fresh.size) {
    later(() => fresh.forEach(wave), 160);
    later(() => crew.querySelectorAll('.web-prop').forEach(el => { if (fresh.has(Number(el.dataset.zone))) { el.classList.add('is-leaving'); later(() => el.remove(), 900); } }), 380);
    later(() => {
      if (all) svg.remove();
      else svg.querySelectorAll('.is-untying').forEach(el => el.remove());
      fresh.forEach(i => burst(alongRoute(routeLine(i), .5), 10, ['sparkle', 'leaf-green'], 6));
      sound();
    }, 900);
    later(() => crew.querySelectorAll('.web-critter.is-away').forEach((el, k) => later(() => { el.classList.remove('is-away'); el.classList.add('is-landing');
      burst({ x: parseFloat(el.style.left) / 100 * W, y: parseFloat(el.style.top) / 100 * H - 8 }, 5, ['sparkle', 'leaf-green'], 5); }, k * 180)), 1400);
    let start = null;
    const frame = t => { if (gone) return; start ??= t; const p = clamp((t - start - 200) / 1300); paintDry(p); if (p < 1) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
  } else paintDry(1);

  // Tap feedback on a place medal (app.js handles the walk itself).
  const onTap = event => { const node = event.target.closest?.('.place-node'); if (!node || node.classList.contains('is-locked')) return;
    const i = [...root.querySelectorAll('.place-node')].indexOf(node); if (i >= 0) burst(door(i), 7, ['sparkle', 'sparkles'], 5); };
  root.addEventListener('click', onTap);

  // One thing at a spot: a speech bubble, the attack button, a HUD button or a character wins over a medal's name, and a HUD button
  // over the whole medal (same rule as the old name tags).
  const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const boxes = sel => [...document.querySelectorAll(sel)].filter(el => el.getClientRects().length).map(el => el.getBoundingClientRect());
  function tidy() {
    const hud = boxes('.topbar button,.topbar a,.map-next-control button,.map-repair summary,.preview-banner');
    const talk = boxes('.map-encounter-say:not([hidden]),.map-encounter-attack:not([hidden]),.map-doto-bubble,.map-encounter-clear:not([hidden])');
    // The explorer and Doto standing over a name: the name hides until they walk on (sprite boxes without their empty margins).
    const actors = boxes('.map-moa,.map-doto').map(r => ({ left: r.left + r.width * .22, right: r.right - r.width * .22, top: r.top + r.height * .1, bottom: r.bottom }));
    for (const node of root.querySelectorAll('.place-node')) {
      const medal = node.querySelector('.place-medal')?.getBoundingClientRect(), name = node.querySelector('.place-name')?.getBoundingClientRect();
      if (!medal) continue;
      const covered = hud.some(r => hit(r, medal));
      node.classList.toggle('is-covered', covered && node !== document.activeElement);
      node.classList.toggle('is-tucked', !covered && !!name && [...hud, ...talk, ...actors].some(r => hit(r, name)));
    }
  }
  const tidying = setInterval(tidy, 200); tidy();

  return {
    sync,
    dispose() { gone = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); clearInterval(tidying); root.removeEventListener('click', onTap); },
  };
}
