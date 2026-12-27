// 2026-12-26: a palm that slides on the map stops the walk where the hero stands, often at the very edge of reach.
// The villain's stroll must not carry the attack button away from there.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= new EventTarget(); // audio.js listens to it as soon as it loads
const { mountMapEncounters } = await import('../src/map-encounters.js');

const REACH = 53, HOME = { x: 200, y: 200 };
function page() {
  const buttons = [], made = [], node = tag => {
    const el = Object.assign(new EventTarget(), { ownerDocument: doc, style: { setProperty() {} }, dataset: {}, classList: { add() {} }, hidden: false, clientWidth: 960, clientHeight: 540, isConnected: true,
      append() {}, after() {}, remove() {}, setAttribute() {}, getAttribute: () => null, matches: () => false, closest: () => null, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ width: 0, height: 0 }) });
    made.push(el); if (tag === 'button') buttons.push(el); return el;
  };
  const doc = { hidden: false, activeElement: null, createElement: node, createElementNS: (_, tag) => node(tag), querySelector: s => s === 'dialog[open]' ? null : hand };
  doc.head = node();
  const hand = Object.assign(node(), { hidden: false, parentElement: node() });
  return { host: node(), attack: () => buttons[0], bubble: () => made.find(el => el.className === 'map-encounter-say') };
}

test('a hero who stops at the first moment of reach keeps the attack button until walking away', () => {
  for (const side of [-1, 1]) for (let start = 0; start < 4100; start += 410) {
    const { host, attack } = page(), foe = { x: 0, y: 0 }, hero = { x: HOME.x + side * 160, y: HOME.y };
    const map = mountMapEncounters({ host, stages: [{ id: 's0', name: 'x', x: HOME.x, y: HOME.y }], reach: REACH, contact: 13, art: { left: '', right: '' } });
    let now = start;
    const frame = () => { map.update({ hero, now: now += 16, project: p => Object.assign(foe, p) }); return !attack().hidden; };
    while (!frame()) { hero.x -= side * 1.6; assert.ok(Math.abs(hero.x - HOME.x) > 5, 'the button shows on the way'); }
    for (let i = 0; i < 600; i++) assert.ok(frame(), `side ${side}, start ${start}: gone after ${i * 16} ms, ${Math.hypot(foe.x - hero.x, foe.y - hero.y).toFixed(1)} away`);
    hero.x += side * 60; assert.equal(frame(), false, 'walking away hides it');
    const xs = []; for (let i = 0; i < 300; i++) { frame(); xs.push(foe.x); }
    assert.ok(Math.max(...xs) - Math.min(...xs) > 20, 'and the villain strolls as before');
    map.destroy();
  }
});

// 2026-12-27: the words left before the voice did, and a won card (blocked) hid the last ones after 0.8 s.
test('a villain bubble stays until 0.2 s after its voice, covers long taunts, and keeps its own time without a voice', () => {
  const play = () => {
    const { host, bubble } = page(), now = { talking: false, held: false }, start = performance.now();
    const map = mountMapEncounters({ host, stages: [{ id: 's0', name: 'x', x: 0, y: 0, lines: ['가자!'] }], reach: REACH, contact: 0, art: { left: '', right: '' }, blocked: () => now.held, speaking: text => now.talking && text === '가자!' });
    const seen = ms => { map.update({ hero: { x: 30, y: 0 }, now: start + ms, project: p => ({ x: p.x + 100, y: p.y + 100 }) }); return !bubble().hidden; };
    seen(0); return { now, seen };
  };
  let { now, seen } = play(); assert.deepEqual([2150, 2250].map(seen), [true, false], 'no voice: 2.2 s as before');
  ({ now, seen } = play()); now.talking = true; assert.deepEqual([100, 2300, 4000].map(seen), [true, true, true]); now.talking = false; assert.deepEqual([4150, 4250].map(seen), [true, false]);
  for (const end of [6008, 6087, 6400, 6850]) {
    ({ now, seen } = play()); now.talking = true;
    assert.deepEqual([5900, end].map(seen), [true, true], 'the first taunt can run past 6 s, including startup');
    now.talking = false;
    assert.deepEqual([end + 175, end + 225].map(seen), [true, false], 'tail follows the line, not a fixed display duration');
  }
  ({ now, seen } = play()); now.talking = true; assert.deepEqual([7900, 8100].map(seen), [true, false], 'a voice that never ends');
  ({ now, seen } = play()); now.talking = now.held = true; assert.deepEqual([800, 3000].map(seen), [true, true], 'a card that waits for the line'); now.talking = false; assert.deepEqual([3150, 3250].map(seen), [true, false]);
  ({ now, seen } = play()); now.held = true; assert.equal(seen(800), false, 'held without a voice: hidden as before');
});
