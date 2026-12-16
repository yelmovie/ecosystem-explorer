// 2026-12-16: map game feel (seeds that bloom on the walkways). Decoration only; it never touches the learning record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seedSpots, openSeeds, alongRoute, STORE } from '../src/map-quest.js';
import { walkable, routeLine, door, PLAZA } from '../src/map-path.js';
import { initialState } from '../src/engine.js';
import { chapters } from '../src/data.js';

test('every seed waits on a walkway, clear of the plaza and the doors, with a stable id', () => {
  const ids = new Set();
  for (let i = 0; i < chapters.length; i++) for (const s of seedSpots(i)) {
    assert.match(s.id, /^[0-4]:[0-2]$/); assert.ok(!ids.has(s.id), s.id); ids.add(s.id);
    assert.ok(walkable(s), `${s.id} is on a walkway`);
    assert.ok(Math.hypot(s.x - PLAZA.x, s.y - PLAZA.y) > 24, `${s.id} is clear of the plaza`);
    assert.ok(Math.hypot(s.x - door(i).x, s.y - door(i).y) > 20, `${s.id} is clear of the door`);
  }
  assert.equal(ids.size, 14);
});

test('seeds appear only on the walkways of places that are open', () => {
  const state = initialState();
  assert.deepEqual(openSeeds(state).map(s => s.place).filter((v, i, a) => a.indexOf(v) === i), [0]);
  state.completed = ['p01', 'p02'];
  assert.deepEqual([...new Set(openSeeds(state).map(s => s.place))], [0, 1]);
});

test('a point along a walkway sits between its ends and reports the walking direction', () => {
  const line = routeLine(4), a = alongRoute(line, 0), b = alongRoute(line, 1);
  assert.ok(Math.hypot(a.x - line[0].x, a.y - line[0].y) < .01 && Math.hypot(b.x - line.at(-1).x, b.y - line.at(-1).y) < .01);
  assert.ok(Math.abs(alongRoute(line, .5).angle - 90) < 5, 'the lab walkway runs down the map');
});

test('bloomed seeds keep their own storage key and the map files are wired in', () => {
  assert.notEqual(STORE, 'life-web-map:mvp:v1');
  assert.match(readFileSync(new URL('../src/map-screen.js', import.meta.url), 'utf8'), /mountQuest/);
  assert.match(readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), /map-quest\.css/);
  for (const name of ['seed', 'bloom-0', 'bloom-1', 'bloom-2', 'bird-up', 'bird-down', 'dust', 'leaf-arrow', 'quest-scroll', 'quest-star'])
    assert.ok(readFileSync(new URL(`../assets/map-web/${name}.webp`, import.meta.url)).length > 500, name);
});
