// 2026-12-16 map game feel (14 생명의 그물 지도). A light layer over the pixel map, decoration and play only:
// seeds that wait on the walkways of open places and bloom into flowers when the explorer walks over them,
// leaf arrows that point down the walkway to the next place, a top banner that shows restored places and flowers,
// sparrows that come back as places are restored, drifting cloud shadows and dust at the explorer's feet.
// Never a learning input and never part of the learning record: bloomed seeds live in their own storage key
// (STORE), in memory only during a teacher demo. Every visible piece is drawn artwork (assets/map-web).
import { W, H, routeLine } from './map-path.js';
import { chapters, activities } from './data.js';
import { accessible, chapterDone } from './engine.js';

export const STORE = 'life-web-map:seeds';
const img = name => `./assets/map-web/${name}.webp`;
const at = p => `left:${(p.x / W * 100).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%`;
const REACH = 20; // map units: how close the explorer walks to wake a seed

// A point at fraction f of a walkway, pushed `side` map units off its centre line, plus the walking direction there.
export function alongRoute(points, f, side = 0) {
  const lens = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y)), total = lens.reduce((a, b) => a + b, 0);
  let d = f * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const a = points[i], b = points[i + 1], t = Math.min(1, d / lens[i]), ux = (b.x - a.x) / lens[i], uy = (b.y - a.y) / lens[i];
      return { x: a.x + (b.x - a.x) * t - uy * side, y: a.y + (b.y - a.y) * t + ux * side, angle: Math.atan2(uy, ux) * 180 / Math.PI };
    }
    d -= lens[i];
  }
}
// Seeds of one place: three along a long walkway, two along the short one to the lab. Ids stay the same between visits.
export function seedSpots(i) {
  const line = routeLine(i), length = line.slice(1).reduce((n, p, k) => n + Math.hypot(p.x - line[k].x, p.y - line[k].y), 0);
  const fractions = length < 110 ? [.34, .7] : [.26, .5, .76];
  return fractions.map((f, k) => ({ id: `${i}:${k}`, place: i, ...alongRoute(line, f, k % 2 ? 4 : -4) }));
}
export const openSeeds = state => chapters.flatMap((_, i) => accessible(state, activities[i * 2].id) ? seedSpots(i) : []);
function readStore() { try { const list = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(list) ? list.filter(x => /^[0-4]:[0-2]$/.test(x)) : []; } catch { return []; } }
function writeStore(list) { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* a full or blocked store only loses decoration */ } }

export function mountQuest(root, { state, reduced = false, preview = false, next = 0, sound = () => {}, say = () => {} } = {}) {
  const world = root.querySelector('.map-world'), viewport = root.querySelector('.map-viewport');
  const done = chapters.map((_, i) => chapterDone(state, i)), restored = done.filter(Boolean).length, all = restored === chapters.length;
  const seeds = openSeeds(state), bloomed = new Set(preview ? [] : readStore().filter(id => seeds.some(s => s.id === id)));
  const timers = new Set(), later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  let gone = false, lastDust = 0;

  // 1. World layer under the actors: cloud shadows, leaf arrows, seeds and flowers.
  const layer = document.createElement('div');
  layer.className = 'quest-layer'; layer.setAttribute('aria-hidden', 'true');
  const flower = s => `<img class="quest-bloom" data-seed="${s.id}" src="${img(`bloom-${(s.place + Number(s.id.slice(2))) % 3}`)}" alt="" draggable="false" style="${at(s)}">`;
  const seed = (s, k) => `<img class="quest-seed" data-seed="${s.id}" src="${img('seed')}" alt="" draggable="false" style="${at(s)};--delay:${(k * .37 % 1.6).toFixed(2)}s">`;
  const guide = all ? '' : [.2, .34, .48, .62, .76].map((f, k) => { const p = alongRoute(routeLine(next), f, k % 2 ? -10 : 10);
    return `<img class="quest-arrow" src="${img('leaf-arrow')}" alt="" draggable="false" style="${at(p)};--turn:${p.angle.toFixed(0)}deg;--delay:${(k * .22).toFixed(2)}s">`; }).join('');
  layer.innerHTML = `<i class="quest-cloud"></i><i class="quest-cloud is-second"></i>${guide}${seeds.map((s, k) => bloomed.has(s.id) ? flower(s) : seed(s, k)).join('')}`;
  (world.querySelector('.web-critters') || world.querySelector('#map-canvas')).after(layer);
  // Birds fly above the actors, so they get their own layer at the end of the world.
  const sky = document.createElement('div');
  sky.className = 'quest-sky'; sky.setAttribute('aria-hidden', 'true');
  world.append(sky);

  // 2. Banner: the five places as small medals (restored ones in colour) and the flower count.
  const banner = document.createElement('div');
  banner.className = 'quest-banner'; banner.setAttribute('role', 'status');
  function paintBanner(pop = false) {
    const full = seeds.length > 0 && bloomed.size === seeds.length;
    banner.classList.toggle('is-full', full);
    banner.setAttribute('aria-label', `되살린 장소 ${restored}/${chapters.length}, 피운 꽃 ${bloomed.size}/${seeds.length}`);
    banner.innerHTML = `<span class="quest-places">${chapters.map((c, i) => `<img class="${done[i] ? 'is-done' : i === next ? 'is-next' : ''}" src="${img(`medal-${i}`)}" alt="" title="${c.place}" draggable="false">`).join('')}</span>`
      + `<span class="quest-count${pop ? ' is-pop' : ''}"><img src="${img(full ? 'quest-star' : 'bloom-0')}" alt="" draggable="false"><b>${bloomed.size}</b><small>/${seeds.length}</small></span>`;
  }
  paintBanner();
  root.append(banner);

  function burst(p, count = 7) {
    if (reduced) return;
    for (let k = 0; k < count; k++) {
      const bit = document.createElement('img'), a = (k / count + Math.random() * .1) * Math.PI * 2, r = 5 + Math.random() * 5;
      bit.className = 'quest-bit'; bit.src = img(k % 3 ? 'sparkle' : 'leaf-green'); bit.alt = '';
      bit.style.cssText = `${at(p)};--dx:${(Math.cos(a) * r * 10).toFixed(0)}%;--dy:${(Math.sin(a) * r * 10 - 50).toFixed(0)}%;--spin:${(Math.random() * 240 - 120).toFixed(0)}deg`;
      layer.append(bit); later(() => bit.remove(), 1000);
    }
  }
  function bloom(s) {
    bloomed.add(s.id);
    if (!preview) writeStore([...new Set([...readStore(), ...bloomed])]);
    const node = layer.querySelector(`.quest-seed[data-seed="${s.id}"]`);
    node?.insertAdjacentHTML('afterend', flower(s));
    const grown = layer.querySelector(`.quest-bloom[data-seed="${s.id}"]`);
    if (reduced) node?.remove();
    else { node?.classList.add('is-taken'); later(() => node?.remove(), 420); grown?.classList.add('is-new'); }
    burst(s); sound('pick'); paintBanner(true);
    if (bloomed.size === seeds.length) later(() => { if (gone) return; sound('discover'); say(all ? '모든 길에 꽃이 피었어!' : '여기까지 온 길에 꽃이 모두 피었어. 새 장소가 열리면 씨앗이 더 나타나.'); }, 500);
  }

  // 3. Sparrows come back with restored places: more places, more often. None over a dry map.
  function fly() {
    if (gone) return;
    later(fly, (15000 - restored * 1800) * (.7 + Math.random() * .6));
    if (document.hidden || sky.childElementCount > 2) return;
    const bird = document.createElement('span'), left = Math.random() < .5;
    bird.className = `quest-bird${left ? ' is-left' : ''}`;
    bird.style.cssText = `top:${(12 + Math.random() * 62).toFixed(1)}%;--rise:${(Math.random() * 16 - 8).toFixed(1)}%;--speed:${(9 + Math.random() * 5).toFixed(1)}s`;
    bird.innerHTML = `<img src="${img('bird-up')}" alt="" draggable="false"><img src="${img('bird-down')}" alt="" draggable="false">`;
    sky.append(bird); later(() => bird.remove(), 15000);
  }
  if (!reduced && restored) later(fly, 2500);

  return {
    // Called by the map every frame with the explorer's position (map units) and whether she is walking.
    move(player, moving) {
      if (gone) return;
      for (const s of seeds) if (!bloomed.has(s.id) && Math.hypot(player.x - s.x, player.y - s.y) < REACH) bloom(s);
      if (moving && !reduced) {
        const now = performance.now();
        if (now - lastDust > 260) {
          lastDust = now;
          const puff = document.createElement('img');
          puff.className = 'quest-dust'; puff.src = img('dust'); puff.alt = '';
          puff.style.cssText = at({ x: player.x + Math.random() * 6 - 3, y: player.y + 1 });
          layer.append(puff); later(() => puff.remove(), 620);
        }
      }
    },
    count: () => [bloomed.size, seeds.length],
    dispose() { gone = true; for (const id of timers) clearTimeout(id); timers.clear(); layer.remove(); sky.remove(); banner.remove(); },
  };
}
