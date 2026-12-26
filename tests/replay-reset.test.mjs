// 2026-12-26: erasing the record (or bringing the backup back) in the middle of 「다시 도전」 must not carry that activity's old answers over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAVE_KEY, initialState } from '../src/engine.js';
import { BACKUP_KEY } from '../src/storage.js';

// A stand-in page: the real app.js runs on it, and every element it asks for answers anything.
const any = own => new Proxy(function () {}, {
  get: (_, k) => own && k in own ? own[k] : k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? [][Symbol.iterator] : any(),
  set: () => true, apply: () => any(), construct: () => any(),
});
const doc = new EventTarget(), win = new EventTarget(), kept = new Map(), shut = any({ open: false });
Object.assign(doc, { hidden: false, querySelector: s => s === '#modal' ? shut : any(), querySelectorAll: () => [], getElementById: () => any(), createElement: () => any(), documentElement: any(), head: any(), body: any() });
const storage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) };
let hash = '#p01';
const page = {
  document: doc, window: globalThis, localStorage: storage, sessionStorage: storage, matchMedia: () => any(), MutationObserver: any(), ResizeObserver: any(), Image: any(), Audio: any(), innerWidth: 1280, innerHeight: 800, scrollTo() {},
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, history: { replaceState() {}, pushState() {} }, addEventListener: win.addEventListener.bind(win), removeEventListener: win.removeEventListener.bind(win),
  location: { protocol: 'http:', hostname: 'localhost', pathname: '/', search: '', get hash() { return hash; }, set hash(v) { hash = '#' + v.replace('#', ''); win.dispatchEvent(new Event('hashchange')); } },
};
for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });

const finished = JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json', import.meta.url), 'utf8'));
kept.set(SAVE_KEY, JSON.stringify(finished));
const { UI } = await import('../src/app.js');
const saved = () => JSON.parse(kept.get(SAVE_KEY));
const press = (action, value = '') => {
  const el = { dataset: { action, value }, disabled: false, closest: s => s === '[data-action]' ? el : null }, e = new Event('click');
  Object.defineProperty(e, 'target', { value: el }); doc.dispatchEvent(e);
};
const tryAgain = () => { location.hash = 'p01'; press('replay-start', 'p01'); };

test('erasing the record in the middle of a try-again leaves nothing behind', () => {
  tryAgain();
  assert.deepEqual(saved().drafts.p01, finished.drafts.p01, 'until then the save keeps the finished answers');
  press('reset');
  assert.deepEqual(saved().completed, []);
  assert.deepEqual(saved().drafts, initialState().drafts);
  assert.deepEqual(JSON.parse(kept.get(BACKUP_KEY)).drafts.p01, finished.drafts.p01, 'the backup holds the finished answers');
});

test('the backup comes back as it was, also in the middle of a try-again', () => {
  press('restore-backup');
  assert.deepEqual(saved().completed, finished.completed); assert.deepEqual(saved().drafts.p01, finished.drafts.p01);
  tryAgain();
  kept.set(BACKUP_KEY, JSON.stringify(initialState()));
  press('restore-backup');
  assert.deepEqual(saved().drafts, initialState().drafts);
});

test('a teacher demo opened in the middle of a try-again gives the finished answers back first', () => {
  for (const visit of ['p02', '']) { // another activity in between, or straight back
    kept.set(BACKUP_KEY, JSON.stringify(finished)); press('restore-backup');
    const before = saved(); tryAgain(); press('unlock'); if (visit) location.hash = visit; press('preview-exit');
    const after = saved();
    for (const part of ['drafts', 'completed', 'evidence']) assert.deepEqual(after[part], before[part], `${part}, visit "${visit}"`);
  }
});

test('leaving the teacher demo in the middle of its own try-again keeps the demo answers out of the record', () => {
  const child = structuredClone(finished); child.completed = child.completed.filter(id => id !== 'p02'); delete child.evidence.p02; child.drafts.p02 = initialState().drafts.p02;
  kept.set(BACKUP_KEY, JSON.stringify(child)); press('restore-backup'); location.hash = 'map';
  const before = saved(); press('unlock'); location.hash = 'p02';
  UI.state.drafts.p02 = structuredClone(finished.drafts.p02); UI.state.completed.push('p02'); // the teacher finishes it in the demo
  press('replay-start', 'p02'); assert.equal(UI.replayKeep?.id, 'p02'); press('preview-exit');
  assert.equal(location.hash, '#map'); assert.deepEqual(saved(), before);
});
