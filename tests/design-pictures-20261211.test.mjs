// 2026-12-11 design upgrade: pictures that follow the data (P07 card pictures, the second drawing per stage).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { causes } from '../src/data.js';
import { causeArt, specimenArt, setArtStage } from '../src/visuals.js';

const file = html => new URL('../' + html.match(/src="\.\/([^"]+)"/)[1], import.meta.url);

test('every P07 card has a picture file, so no card stands out by lacking one', () => {
  const words = new Set(causes.flatMap(c => [...c.action, ...c.change, ...c.impact]));
  assert.equal(words.size, 6);
  for (const text of words) { const html = causeArt(text); assert.ok(html, text); assert.ok(existsSync(file(html)), text); }
});

test('the second drawing shows only in its stages and its files exist', () => {
  for (const id of ['plants', 'grasshopper', 'caterpillar', 'frog', 'sparrow', 'snake', 'sun', 'water', 'leaves', 'sapling']) {
    setArtStage('p05'); const alt = specimenArt(id);
    setArtStage('p02'); const first = specimenArt(id);
    assert.match(alt, /learning-v3\/alt-/); assert.doesNotMatch(first, /alt-/);
    assert.ok(existsSync(file(alt)), id);
  }
  setArtStage('p05'); assert.doesNotMatch(specimenArt('mushroom'), /alt-/); // its second drawing adds moss, kept out of the stages
  setArtStage('');
});
