import test from 'node:test';
import assert from 'node:assert/strict';
import { mountInteractions, passFingerTaps } from '../src/interactions.js';
import { bindMapCameraPointer } from '../src/map-camera.js';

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
    Object.assign(e, { pointerId, isPrimary: pointerId === 1, pointerType: 'touch', button: 0, clientX: x, clientY: y }); doc.dispatchEvent(e);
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

// 2026-12-27: with a palm on the tablet the browser sends no click for the finger that presses.
function tapPage() {
  const win = Object.assign(new EventTarget(), { MouseEvent: class extends Event { constructor(type, init) { super(type, init); Object.assign(this, { sent: init }); } } });
  passFingerTaps(win);
  const button = Object.assign(new EventTarget(), { isConnected: true, off: false, clicks: 0, closest(sel) { return sel === ':disabled' && this.off ? this : null; } });
  button.addEventListener('click', e => { button.clicks++; assert.equal(e.sent.detail, 1); });
  const send = (type, pointerId, more = {}) => { const e = new Event(type, { cancelable: true }); Object.defineProperties(e, { target: { value: more.target ?? button }, timeStamp: { value: more.at ?? 0 }, isTrusted: { value: true } });
    win.dispatchEvent(Object.assign(e, { pointerId, isPrimary: pointerId === 1, pointerType: more.pointerType ?? 'touch', button: 0, detail: more.detail ?? 0, clientX: more.x ?? 50, clientY: 20 })); return e; };
  const press = (id, { slip = 0, ms = 80, end = 'pointerup' } = {}) => { button.clicks = 0; send('pointerdown', id, { at: 1000 }); send(end, id, { at: 1000 + ms, x: 50 + slip }); return button.clicks; };
  return { button, send, press };
}

test('a press beside a resting palm counts once; a slide, a long rest or a lost finger does not', () => {
  const { button, send, press } = tapPage();
  assert.equal(press(1), 0, 'the browser sends the first finger its own click');
  assert.equal(press(2), 1);
  assert.equal(send('click', 2, { at: 1090, detail: 1 }).defaultPrevented, true, 'a browser click for the same press is dropped');
  press(2); assert.equal(send('click', 2, { at: 1090 }).defaultPrevented, false, 'Enter still works');
  press(2); send('pointerdown', 1); assert.equal(send('click', 1, { at: 1090, detail: 1 }).defaultPrevented, false, 'and so does the next press');
  assert.equal(press(2, { slip: 8 }), 1); assert.equal(press(2, { slip: 9 }), 0, 'a drag starts at 9px');
  assert.equal(press(2, { ms: 1000 }), 1); assert.equal(press(2, { ms: 1001 }), 0, 'a second palm');
  assert.equal(press(2, { end: 'pointercancel' }), 0);
  button.off = true; assert.equal(press(2), 0);
});

test('on the map a passed-on press reaches the place, and two fingers that zoom do not', () => {
  const real = { window: globalThis.window, document: globalThis.document }; Object.assign(globalThis, { window: new EventTarget(), document: new EventTarget() });
  try {
    const surface = Object.assign(new EventTarget(), { classList: { add() {}, remove() {} }, getBoundingClientRect: () => ({ left: 0, top: 0 }) });
    bindMapCameraPointer(surface, { camera: { x: 0, y: 0, scale: 1, mode: 'follow', world: p => p, pan() {}, zoomAt() {} }, player: () => ({ x: 0, y: 0 }), blocked: () => false, onStart() {}, onMove() {} });
    const send = (type, pointerId, clientX) => surface.dispatchEvent(Object.assign(new Event(type), { pointerId, button: 0, clientX, clientY: 0 }));
    const click = trusted => { const e = Object.assign(new Event('click', { cancelable: true }), { detail: 1 }); Object.defineProperty(e, 'isTrusted', { value: trusted }); surface.dispatchEvent(e); return !e.defaultPrevented; };
    for (const [slide, want] of [[16, true], [17, false]]) {
      send('pointerdown', 1, 0); send('pointerdown', 2, 300); send('pointermove', 1, -slide);
      assert.equal(click(false), want, `${slide}px`); assert.equal(click(true), !want, 'the map swallows one click after a gesture');
      window.dispatchEvent(Object.assign(new Event('pointercancel'), { pointerId: 1 })); window.dispatchEvent(Object.assign(new Event('pointercancel'), { pointerId: 2 }));
    }
  } finally { Object.assign(globalThis, real); }
});

test('p08 ignores the native click of a resting first touch only on the river observation', () => {
  const { button, send } = tapPage();
  const river = { closest: selector => selector === '[data-action="time-read"]' ? river : null };
  const press = (duration, { target = river, other = false, pointerType = 'touch', detail = 1, end = 'pointerup' } = {}) => {
    send('pointerdown', 1, { at: 10, target, pointerType });
    if (other) {
      send('pointerdown', 2, { at: 40 });
      send('pointerup', 2, { at: 100 });
    }
    send(end, 1, { at: duration + 10, target, pointerType });
    return send('click', 1, { at: duration + 20, target, pointerType, detail }).defaultPrevented;
  };
  assert.equal(press(1200), true, 'a long press is not an answer');
  assert.equal(press(1000), false, 'the next deliberate tap works');
  assert.equal(press(750, { other: true }), true, 'a second finger took over');
  assert.equal(button.clicks, 1, 'the second finger still clicked once');
  assert.equal(press(50, { end: 'pointercancel' }), true);
  assert.equal(press(1300, { target: button }), false, 'hold-to-compare and other buttons are unchanged');
  assert.equal(press(1300, { pointerType: 'mouse' }), false);
  assert.equal(press(1300, { detail: 0 }), false, 'keyboard activation');
  assert.equal(press(80), false);
});

test('p04 and p08 compare only while the finger pressing the first photo is down', () => {
  const p = page();
  try {
    const photo = node();
    photo.closest = selector => selector === '.first-photo' ? photo : null;
    const held = () => photo.dataset.comparing === 'true';
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      p.send('pointerdown', 2, photo);
      assert.equal(held(), true, 'a second finger can compare');
      p.send('pointerup', 1, node());
      assert.equal(held(), true, 'a different finger cannot end the comparison');
      p.send(end, 2, photo);
      assert.equal(held(), false, end);
    }
    p.send('pointerdown', 1, photo);
    window.dispatchEvent(new Event('blur'));
    assert.equal(held(), false);
    assert.deepEqual(p.drops, []);
  } finally { p.close(); }
});
