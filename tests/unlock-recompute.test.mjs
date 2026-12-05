// F15: unlocks are recomputed from the saved record (2026-11-21). Since 2026-12-05 a save that keeps records opens
// activities from its records only; a save from before records existed keeps its old flags.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { restoreState, accessible, initialState } from '../src/engine.js';
import { activities } from '../src/data.js';

const ids = activities.map(a => a.id);
const open = state => ids.filter(id => accessible(state, id));
// The rule before F15: only the stored completed list and the stored unlocked flag.
const oldOpen = raw => {
  const completed = Array.isArray(raw?.completed) ? raw.completed.filter(x => ids.includes(x)) : [];
  return ids.filter((id, i) => raw?.unlocked === true || i === 0 || completed.includes(ids[i - 1]));
};
// Synthetic, anonymous v1 save: no browser artifacts, student records or external disk required.
const completedFixture = JSON.parse(readFileSync(new URL('./fixtures/completed-save-v1.json', import.meta.url), 'utf8'));

test('a finished save in the current production format comes back unchanged', () => {
  const state = restoreState(JSON.parse(JSON.stringify(completedFixture)));
  assert.deepEqual(state.completed, completedFixture.completed);
  assert.equal(state.unlocked, false);
  assert.deepEqual(open(state), ids);
  assert.deepEqual(Object.keys(state.evidence).sort(), [...completedFixture.completed].sort());
});

test('older saves keep what they had: a completed list without evidence, and the old unlocked flag', () => {
  const legacy = { version: 1, completed: ['p01', 'p02', 'p03'], drafts: {} };
  const state = restoreState(legacy);
  assert.deepEqual(state.completed, ['p01', 'p02', 'p03']);
  assert.deepEqual(open(state), ['p01', 'p02', 'p03', 'p04']);
  // The engine keeps an old unlocked flag; storage.js then turns it off on load (since 2026-11-09) because it was the
  // teacher demo flag, not a student unlock. That rule is unchanged by F15.
  const teacher = restoreState({ version: 1, unlocked: true, completed: [], drafts: {} });
  assert.equal(teacher.unlocked, true);
  assert.deepEqual(open(teacher), ids);
});

test('a saved record opens its activity even when the completed flag was lost', () => {
  const evidence = { p01: completedFixture.evidence.p01, p02: completedFixture.evidence.p02 };
  const state = restoreState({ version: 1, completed: [], evidence, drafts: {} });
  assert.deepEqual(state.completed, ['p01', 'p02']);
  assert.equal(accessible(state, 'p03'), true);
  assert.equal(accessible(state, 'p04'), false);
  assert.deepEqual(state.evidence.p02, restoreState({ version: 1, drafts: { p02: completedFixture.evidence.p02 } }).drafts.p02);
  // Chapter 1 is done, so its villain record survives the same way as before.
  const hits = restoreState({ version: 1, completed: [], evidence, mapHits: { 0: 3 }, drafts: {} });
  assert.equal(hits.mapHits['0'], 3);
});

test('real saves (current format, or from before records) never open fewer activities than the stored values did', () => {
  const samples = [
    completedFixture,
    { version: 1, completed: ['p01'], drafts: {} },
    { version: 1, unlocked: true, completed: ['p01'], drafts: {} },
    { version: 1, completed: ids, drafts: {} },
  ];
  for (const raw of samples) {
    const state = restoreState(JSON.parse(JSON.stringify(raw)));
    const before = oldOpen(raw), after = open(state);
    assert.ok(before.every(id => after.includes(id)), `lost ${before.filter(id => !after.includes(id))}`);
    for (const id of raw.completed) assert.ok(state.completed.includes(id), `dropped ${id}`);
    assert.equal(new Set(state.completed).size, state.completed.length);
  }
});

test('F15 (2026-12-05): in a save that keeps records, a completed flag without its record opens nothing', () => {
  const hand = restoreState({ version: 1, completed: ['p01', 'p02', 'p06'], evidence: { p01: completedFixture.evidence.p01, p02: completedFixture.evidence.p02 }, drafts: {} });
  assert.deepEqual(hand.completed, ['p01', 'p02']);
  assert.equal(accessible(hand, 'p07'), false);
  assert.equal(accessible(hand, 'p03'), true);
  // The evidence key removed, but newer keys show the save was written with records: the flags alone still open nothing.
  for (const extra of [{ mapHits: {} }, { music: false }, { sfx: true }, { musicVolume: 30 }, { voice: false }, { achievement: {} }]) {
    const stripped = restoreState({ version: 1, completed: ['p01', 'p06'], drafts: {}, ...extra });
    assert.deepEqual(stripped.completed, []);
    assert.equal(accessible(stripped, 'p07'), false);
  }
  // Records with the matching flags: nothing changes.
  const real = restoreState({ version: 1, completed: ['p01', 'p02', 'p03'], evidence: { p01: completedFixture.evidence.p01, p02: completedFixture.evidence.p02, p03: completedFixture.evidence.p03 }, drafts: {} });
  assert.deepEqual(real.completed, ['p01', 'p02', 'p03']);
});

test('broken records never unlock anything and never break the restore', () => {
  for (const evidence of [null, 'p05', ['p05']]) {
    const state = restoreState({ version: 1, completed: ['p01'], evidence, drafts: {} });
    assert.deepEqual(state.completed, ['p01']);
    assert.deepEqual(open(state), ['p01', 'p02']);
  }
  for (const evidence of [{ p05: 'done' }, { p05: ['x'] }, { p99: {} }, { __proto__: { p05: {} } }, { constructor: {} }, { p05: null }]) {
    const state = restoreState({ version: 1, completed: ['p01'], evidence, drafts: {} });
    assert.deepEqual(state.completed, []);
    assert.deepEqual(open(state), ['p01']);
  }
  assert.deepEqual(restoreState({ version: 2, completed: ids, evidence: completedFixture.evidence }).completed, []);
  assert.deepEqual(restoreState(null), initialState());
});
