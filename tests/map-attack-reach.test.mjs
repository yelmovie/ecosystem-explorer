// 2026-12-26: a palm that slides on the map stops the walk where the hero stands, often at the very edge of reach.
// The villain's stroll must not carry the attack button away from there.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= new EventTarget(); // audio.js listens to it as soon as it loads
const { mountMapEncounters } = await import('../src/map-encounters.js');

const REACH = 53, HOME = { x: 200, y: 200 };
function page() {
  const buttons = [], node = tag => {
    const el = Object.assign(new EventTarget(), { ownerDocument: doc, style: { setProperty() {} }, dataset: {}, classList: { add() {} }, hidden: false, clientWidth: 960, clientHeight: 540, isConnected: true,
      append() {}, after() {}, remove() {}, setAttribute() {}, getAttribute: () => null, matches: () => false, closest: () => null, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ width: 0, height: 0 }) });
    if (tag === 'button') buttons.push(el); return el;
  };
  const doc = { hidden: false, activeElement: null, createElement: node, createElementNS: (_, tag) => node(tag), querySelector: s => s === 'dialog[open]' ? null : hand };
  doc.head = node();
  const hand = Object.assign(node(), { hidden: false, parentElement: node() });
  return { host: node(), attack: () => buttons[0] };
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
