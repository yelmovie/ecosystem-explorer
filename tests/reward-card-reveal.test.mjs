import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { revealCardFace } from '../src/reward-cards.js';

function fakeCard(finish = () => Promise.resolve()) {
  const classes = new Set();
  const phases = [];
  const card = {
    classList: classes,
    style: {},
    animate(keyframes, options) {
      const phase = { faceDown: classes.has('is-face-down'), keyframes, options, cancelled: false };
      phases.push(phase);
      return {
        finished: finish(phases.length),
        cancel() { phase.cancelled = true; },
      };
    },
  };
  // DOMTokenList.remove, unlike Set.delete, is the real card API.
  classes.remove = name => classes.delete(name);
  return { card, phases, classes };
}

test('each reward rarity switches from back to artwork and settles at full width', async () => {
  for (let tier = 0; tier < 5; tier++) {
    const { card, phases, classes } = fakeCard();
    await revealCardFace(card, { x: -420, y: 160 }, tier);
    assert.deepEqual(phases.map(phase => phase.faceDown), [true, false]);
    assert.equal(phases[1].keyframes.at(-1).transform, 'scale(1)');
    assert.ok(phases.every(phase => phase.cancelled));
    assert.ok(!classes.has('is-face-down'));
    assert.equal(card.style.transform, 'none');
  }
});

test('cancelling either animation cannot leave the card edge-on or face-down', async () => {
  const { card, phases, classes } = fakeCard(() => Promise.reject(new Error('animation interrupted')));
  await revealCardFace(card, { x: 0, y: 0 }, 2);
  assert.deepEqual(phases.map(phase => phase.faceDown), [true, false]);
  assert.ok(phases.every(phase => phase.cancelled));
  assert.ok(!classes.has('is-face-down'));
  assert.equal(card.style.transform, 'none');
});

test('a stalled animation has a bounded fallback and uncovers the card artwork', async () => {
  const { card, phases, classes } = fakeCard(number => number === 1 ? new Promise(() => {}) : Promise.resolve());
  await revealCardFace(card, { x: 0, y: 0 }, 0);
  assert.ok(phases.every(phase => phase.cancelled));
  assert.ok(!classes.has('is-face-down'));
  assert.equal(card.style.transform, 'none');
});

test('without Web Animations support, the card immediately settles face-up', async () => {
  const { card, classes } = fakeCard();
  delete card.animate;
  await revealCardFace(card, { x: 0, y: 0 }, 4);
  assert.ok(!classes.has('is-face-down'));
  assert.equal(card.style.transform, 'none');
});

test('front and back use explicit mutually exclusive visibility without 3D transforms', () => {
  const css = readFileSync(new URL('../src/reward-cards.css', import.meta.url), 'utf8');
  assert.match(css, /\.rc-back\s*\{\s*display:\s*none/);
  assert.match(css, /\.rc-card\.is-face-down\s+\.rc-front\s*\{\s*display:\s*none/);
  assert.match(css, /\.rc-card\.is-face-down\s+\.rc-back\s*\{\s*display:\s*grid/);
  assert.doesNotMatch(css, /rotateY\(|rotateX\(|preserve-3d|backface-visibility/);
});

test('activity styles cannot change the types of card variables after returning to the map', () => {
  const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
  const cards = read('reward-cards.css') + read('reward-cards.js');
  const cardVariables = new Set(cards.match(/--[\w-]+/g));
  for (const file of readdirSync(new URL('../src/', import.meta.url)).filter(file => file.endsWith('.css') && file !== 'reward-cards.css')) {
    for (const [, name] of read(file).matchAll(/@property\s+(--[\w-]+)/g)) {
      assert.ok(!cardVariables.has(name), file + ' registers a document-wide type for ' + name);
    }
  }
});

test('regular, completion and album cards derive both dimensions from the same height', () => {
  const css = readFileSync(new URL('../src/reward-cards.css', import.meta.url), 'utf8');
  const rule = css.match(/\.rc-card\s*\{([^}]+)\}/)[1];
  assert.match(rule, /width:\s*calc\(var\(--rc-height\)\s*\*\s*2\s*\/\s*3\)/);
  assert.match(rule, /height:\s*var\(--rc-height\)/);
  assert.match(css, /\.rc-card\.is-mini\s*\{\s*--rc-height:\s*min\(/);
  assert.match(css, /\.rc-album-item \.rc-card\.is-mini\s*\{\s*--rc-height:\s*var\(--mh\)/);
});
