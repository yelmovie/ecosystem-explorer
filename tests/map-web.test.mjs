import test from 'node:test';
import assert from 'node:assert/strict';
import { door, PLAZA, routeLine, walkable, beforeDoor } from '../src/map-path.js';
import { doorPosition, webRopes } from '../src/map-web.js';
import { activities, chapters } from '../src/data.js';
import { chapterDone } from '../src/engine.js';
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

test('restored walkways stay clear as each pair of missions is completed', () => {
  for (let n = 0; n <= activities.length; n++) {
    const state = { completed: activities.slice(0, n).map(a => a.id), mapHits: {} };
    const done = chapters.map((_, i) => chapterDone(state, i));
    const markup = webRopes(done);
    chapters.forEach((_, i) => assert.equal(markup.includes(`data-rope="${i}"`), n < (i + 1) * 2));
    if (n === activities.length) assert.equal(markup, '');
  }
});

test('only the newly restored path unravels, with no rope on the next map visit', () => {
  for (let i = 0; i < chapters.length; i++) {
    const done = chapters.map((_, j) => j <= i);
    const markup = webRopes(done, new Set([i]));
    assert.match(markup, new RegExp(`class="web-rope is-untying" data-rope="${i}"`));
    assert.equal(markup.match(/is-untying/g)?.length, 1);
    assert.equal(markup.match(/data-rope=/g)?.length, chapters.length - i);
    assert.ok(!webRopes(done).includes(`data-rope="${i}"`));
  }
});

test('the plaza decoration depends only on the existing hit record', () => {
  assert.equal(ownedRewardCards({}).every(Boolean), false);
  assert.equal(ownedRewardCards({ 0: 3, 1: 3, 2: 3, 3: 3, 4: 2 }).every(Boolean), false);
  assert.equal(ownedRewardCards({ 0: 3, 1: 3, 2: 3, 3: 3, 4: 3 }).every(Boolean), true);
});

test('villains wait on the walkway, clear of the place medal and never past the middle', () => {
  for (let i = 0; i < 5; i++) {
    const spot = beforeDoor(i, 58), gap = Math.hypot(spot.x - door(i).x, spot.y - door(i).y);
    assert.ok(walkable(spot), `villain ${i} stands on the path`);
    assert.ok(gap > 30 && gap <= 58.01, `villain ${i} is ${gap.toFixed(0)} units from the door`);
    assert.ok(Math.hypot(spot.x - PLAZA.x, spot.y - PLAZA.y) > 30, `villain ${i} leaves the plaza free`);
  }
});
