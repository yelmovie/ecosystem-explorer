import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, restoreState } from '../src/engine.js';

// C (2026-12-06): a save still at the old default 30 moves once to 63; a size the learner chose stays.
test('saved music size: the old default moves once, other sizes stay, a second load changes nothing', () => {
  const load = raw => restoreState({ version: 1, ...raw });
  const moved = load({ music: true, sfx: true, musicVolume: 30 });
  assert.equal(moved.musicVolume, 63); assert.equal(moved.musicMix, 1);
  assert.equal(load(JSON.parse(JSON.stringify(moved))).musicVolume, 63, 'second load: no change');
  assert.equal(load({ musicVolume: 45 }).musicVolume, 45, 'a size the learner chose stays');
  assert.equal(load({ musicVolume: 0 }).musicVolume, 0);
  assert.equal(load({ musicVolume: 30, musicMix: 1 }).musicVolume, 30, '30 chosen after the move stays');
  assert.equal(initialState().musicMix, 1);
  const kept = load({ musicVolume: 30, completed: ['p01'], evidence: { p01: {} } });
  assert.deepEqual(kept.completed, ['p01'], 'the rest of the save is untouched');
});

// B (2026-12-06): music size goes through a GainNode (iPad Safari ignores el.volume), with the mix-standard values.
test('music size follows the mix standard through a gain node, routed once, same origin only', async () => {
  const doc = new EventTarget(); doc.hidden = false; doc.querySelector = () => null;
  globalThis.document = doc; globalThis.location = { href: 'https://game.test/', origin: 'https://game.test' };
  const sources = [], gains = [];
  const param = start => ({ value: start, events: [], cancelScheduledValues() {}, setValueAtTime(v) { this.events.push(['set', v]); this.value = v; }, linearRampToValueAtTime(v, t) { this.events.push(['ramp', v, t]); this.value = v; }, exponentialRampToValueAtTime() {} });
  globalThis.AudioContext = class {
    constructor() { this.state = 'running'; this.currentTime = 2; this.destination = {}; }
    createMediaElementSource(el) { const s = { el, connect() {} }; sources.push(s); return s; }
    createGain() { const g = { gain: param(1), context: this, connect() {}, disconnect() {} }; gains.push(g); return g; }
    createOscillator() { return { frequency: param(0), connect() {}, disconnect() {}, start() {}, stop() {} }; }
    resume() { return Promise.resolve(); }
  };
  globalThis.Audio = class { constructor(src) { this.src = src; this.paused = true; this.volume = 1; this.dataset = {}; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } };
  globalThis.performance ??= { now: () => 0 };
  const audio = await import('../src/audio.js');
  audio.configureAudio({ music: true, sfx: true, musicVolume: 63 }); audio.startMusic();
  const main = sources.at(-1)?.el, gain = gains.find(g => g.gain.events.length)?.gain;
  assert.ok(main, 'the music element is routed'); assert.equal(main.volume, 1, 'el.volume hands over to the gain');
  assert.ok(Math.abs(gain.value - .63) < 1e-9);
  audio.mediaPriority(true); assert.ok(Math.abs(gain.value - .63 * .7) < 1e-9, 'voice ducking ×.7');
  assert.deepEqual(gain.events.at(-1).slice(0, 1), ['ramp']); assert.ok(Math.abs(gain.events.at(-1)[2] - 2.3) < 1e-9, '0.3 s glide');
  audio.mediaPriority(false); audio.setActivityCues(true); assert.ok(Math.abs(gain.value - .63 * .82) < 1e-9, 'activity ×.82');
  audio.configureAudio({ music: true, sfx: true, musicVolume: 40 }); assert.ok(Math.abs(gain.value - .4 * .82) < 1e-9, 'the slider scales it');
  assert.equal(sources.filter(s => s.el === main).length, 1, 'routed once');
  const { setLevel } = await import('../src/media-gain.js');
  assert.equal(setLevel({ src: 'https://other.test/a.mp3', volume: 1 }, .5), false, 'another origin keeps el.volume');
  delete globalThis.AudioContext; delete globalThis.Audio; delete globalThis.document; delete globalThis.location;
});
