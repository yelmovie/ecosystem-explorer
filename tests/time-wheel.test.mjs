// P02 시간 태엽: the rules without a screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { wheelItems, sortInto, wind, need, wheelLines } from '../src/time-wheel.js';
import { specimens } from '../src/data.js';

test('the wheel asks for what is not sorted yet, then the sea water', () => {
  assert.deepEqual(wheelItems({}, '').map(s => s.id), [...specimens.map(s => s.id), 'seawater']);
  assert.deepEqual(wheelItems({ tree: 'living', water: 'nonliving' }, 'nonliving').map(s => s.id), specimens.map(s => s.id).filter(id => !['tree', 'water'].includes(id)));
  const all = Object.fromEntries(specimens.map(s => [s.id, s.type]));
  assert.deepEqual(wheelItems(all, ''), [{ id: 'seawater', name: '바닷물', type: 'nonliving' }]);
  assert.deepEqual(wheelItems(all, 'nonliving'), []);
});
test('a thing belongs on one side only, by the data', () => {
  for (const s of wheelItems({}, '')) { assert.equal(sortInto(s.type, s.type), true); assert.equal(sortInto(s.type, s.type === 'living' ? 'nonliving' : 'living'), false); }
});
test('winding counts both ways and does not jump where the angle wraps', () => {
  assert.equal(wind(0, 10, 40), 30); assert.equal(wind(30, 40, 10), 60);
  assert.equal(wind(0, 170, -170), 20); assert.equal(wind(0, -170, 170), 20);
  let total = 0; for (let a = 0; a < 720; a += 15) { const at = v => ((v + 180) % 360) - 180; total = wind(total, at(a), at(a + 15)); }
  assert.equal(total, 720);
  assert.equal(need(0), 450); assert.equal(need(1), 270);
});
test('no line uses the unwanted 「네」 or a run word', () => { for (const t of Object.values(wheelLines)) assert.doesNotMatch(t, /(^|\s)네(가)?\s|달리/); });
