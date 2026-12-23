import test from 'node:test';
import assert from 'node:assert/strict';
import { causes } from '../src/data.js';
import { clues, judgeClue, pictureBox, torchLines } from '../src/torch.js';

test('p07 torch: backward from the effect, each case has one right clue per step', () => {
  assert.deepEqual(clues.map(c => c.id).filter(id => judgeClue(0, 0, id) === 'ok'), ['water']);
  assert.deepEqual(clues.map(c => c.id).filter(id => judgeClue(0, 1, id) === 'ok'), ['drain']);
  assert.deepEqual(clues.map(c => c.id).filter(id => judgeClue(1, 0, id) === 'ok'), ['hill']);
  assert.deepEqual(clues.map(c => c.id).filter(id => judgeClue(1, 1, id) === 'ok'), ['stump']);
  assert.equal(judgeClue(0, 0, 'drain'), 'order', 'the cause found too early is a good clue, not a wrong one');
  assert.equal(judgeClue(0, 0, 'stump'), 'wrong'); assert.equal(judgeClue(1, 1, 'drain'), 'wrong');
  assert.equal(judgeClue(0, 1, 'water'), 'found');
  for (const c of clues) assert.ok(causes.some(v => [...v.action, ...v.change].includes(c.card)), c.id);
  for (const k of ['fish', 'bird']) for (const s of ['', 'Why', 'Wrong', 'Goal']) assert.ok(torchLines[k + s], k + s);
});
test('p07 torch: every clue stays on screen in landscape, upright and phone stages', () => {
  for (const [w, h] of [[1280, 800], [800, 1280], [1024, 768], [915, 412], [1920, 1080], [390, 844]]) {
    const b = pictureBox(w, h, 100);
    assert.ok(b.top + b.height <= h || b.height >= h);
    for (const c of clues) {
      const x = b.left + b.width * c.x / 100, y = b.top + b.height * c.y / 100;
      assert.ok(x > 25 && x < w - 25 && y > 60 && y < h - 60, `${c.id} at ${w}x${h}: ${x},${y}`);
    }
  }
});
