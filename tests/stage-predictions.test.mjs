// L1 (2026-12-05): every activity has a prediction step. p04 and p06 ask inside the activity; the rest use stagePredictions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { activities, stagePredictions } from '../src/data.js';
import { restoreState, initialState } from '../src/engine.js';

test('every activity without its own prediction has one, with one option that fits what the activity shows', () => {
  const own = ['p04', 'p06'];
  assert.deepEqual(activities.map(a => a.id).filter(id => !own.includes(id)), Object.keys(stagePredictions));
  for (const [id, item] of Object.entries(stagePredictions)) {
    assert.ok(item.ask && item.result, id);
    assert.ok(item.options.length >= 2, id);
    assert.equal(item.options.filter(([key]) => key === item.fit).length, 1, id);
    assert.equal(new Set(item.options.map(([key]) => key)).size, item.options.length, id);
  }
});

test('saved predictions come back; unknown activities and options are dropped; old saves have none', () => {
  const state = restoreState({ version: 1, predictions: { p01: 'two', p02: 'maybe', p04: 'food', p99: 'x', __proto__: { p03: 'sun' } } });
  assert.deepEqual(state.predictions, { p01: 'two' });
  assert.deepEqual(restoreState({ version: 1, predictions: 'p01' }).predictions, {});
  assert.deepEqual(restoreState({ version: 1 }).predictions, {});
  assert.deepEqual(initialState().predictions, {});
});
