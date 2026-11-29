import test from 'node:test';
import assert from 'node:assert/strict';
import { door, PLAZA, routeLine, walkable } from '../src/map-path.js';
import { doorPosition } from '../src/map-web.js';
import { ownedRewardCards } from '../src/map-reward-cards.js';

test('every food-web rope runs on the walkway from the plaza to its place node', () => {
  for (let i = 0; i < 5; i++) {
    const line = routeLine(i);
    assert.deepEqual(line[0], PLAZA);
    assert.deepEqual(line.at(-1), door(i));
    assert.ok(line.every(walkable), `rope ${i} stays on the path`);
    const { left, top } = doorPosition(i);
    assert.ok(left > 0 && left < 100 && top > 0 && top < 100, `node ${i} sits on the map`);
  }
});

test('the plaza decoration depends only on the existing hit record', () => {
  assert.equal(ownedRewardCards({}).every(Boolean), false);
  assert.equal(ownedRewardCards({ 0: 3, 1: 3, 2: 3, 3: 3, 4: 2 }).every(Boolean), false);
  assert.equal(ownedRewardCards({ 0: 3, 1: 3, 2: 3, 3: 3, 4: 3 }).every(Boolean), true);
});
