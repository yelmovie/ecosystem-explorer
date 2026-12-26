import test from 'node:test';
import assert from 'node:assert/strict';
import { mountInteractions } from '../src/interactions.js';

// 2026-12-26: children rest a palm on the tablet, so the finger that drags is often the second one down.
const node = (dataset = {}) => ({
  dataset, style: {}, held: new Set(), gone: false,
  classList: { add() {}, remove() {}, contains: () => false },
  closest(sel) { return sel.includes(dataset.drop ? '[data-drop]' : '[data-drag]') && (dataset.drag || dataset.drop) ? this : null; },
  getAttribute: () => null, setAttribute() {}, removeAttribute() {},
  setPointerCapture(id) { this.held.add(id); }, hasPointerCapture(id) { return this.held.has(id); }, releasePointerCapture(id) { this.held.delete(id); },
  cloneNode: () => node(), remove() { this.gone = true; },
});
function page() {
  const drops = [], ghosts = [], doc = new EventTarget(), real = { document: globalThis.document, window: globalThis.window };
  let under = null;
  Object.assign(doc, { querySelector: () => null, querySelectorAll: () => [], elementFromPoint: () => under, body: { append: g => ghosts.push(g) } });
  globalThis.document = doc; globalThis.window = new EventTarget();
  mountInteractions({ app: { contains: () => true }, applyDrop: (kind, item, group) => drops.push(`${item}>${group}`), connectDrop() {}, onScrub() {}, onLens() {} });
  const send = (type, pointerId, target, x = 0, y = 0) => {
    const e = new Event(type, { cancelable: true });
    Object.defineProperty(e, 'target', { value: target });
    Object.assign(e, { pointerId, isPrimary: pointerId === 1, button: 0, clientX: x, clientY: y }); doc.dispatchEvent(e);
  };
  return { drops, ghosts, send, over: n => { under = n; }, left: () => ghosts.filter(g => !g.gone).length, close: () => Object.assign(globalThis, real) };
}

test('a card follows the finger that holds it while a palm rests, moves or leaves', () => {
  const p = page(), empty = node(), card = node({ drag: 'classify', item: 'tree' }), other = node({ drag: 'classify', item: 'frog' }), box = node({ drop: 'classify', group: 'living' });
  try {
    for (const palm of [empty, other]) { // on an empty place, or on another card
      p.drops.length = 0;
      p.send('pointerdown', 1, palm); p.send('pointerdown', 2, card, 10, 10); p.send('pointermove', 2, card, 60, 60);
      assert.equal(p.left(), 1, 'the card is lifted'); const [ghost] = p.ghosts.slice(-1);
      p.send('pointermove', 1, palm, 4, 4); p.send('pointerdown', 3, card, 200, 200); p.send('pointermove', 3, card, 300, 300);
      assert.equal(ghost.style.left, '60px', 'no other finger moves it');
      p.send('pointercancel', 1, palm); p.send('pointerup', 3, card, 300, 300);
      assert.deepEqual(p.drops, [], 'and no other finger lets it go'); assert.equal(p.left(), 1);
      p.over(box); p.send('pointerup', 2, card, 90, 90);
      assert.deepEqual(p.drops, ['tree>living']); assert.equal(p.left(), 0, 'nothing stays on the screen');
    }
  } finally { p.close(); }
});
