import { createThemeEffects } from './theme-effects.js';
import { setLevel, onGainReady } from './media-gain.js';
// Soft birdlike discovery tones and water-drop connections, synthesized locally.
// Settings: the music and the effects each have a switch and a size; voices have their own switch (app.js).
let musicOn = true, sfxOn = true, musicLevel = .3, sfxLevel = 1, mediaActive = false;
// Map combat cues (swing, hits, exit, appear, contact, a place opening, footsteps) pass a voice: the villain's own line must not silence its hit.
// Mute and hidden tabs still stop them; card cues and UI tones keep the voice rule. A voice that starts no longer cuts a ringing cue.
// Combat, card and unlock cues ring together (theme-effects.js 'reward' lane); a UI tone or a footstep never cuts them.
let combatPass = false;
const passVoice = fn => { combatPass = true; try { return fn(); } finally { combatPass = false; } };
// A voice silences the effects, except while an achievement card is open: the villain's parting line must not mute its reveal.
// Effects master 1.0 (was .75; 2026-12-05 mix standard raised the music, so the effects rose by the same amount, +2.5 dB).
const effects = createThemeEffects('ecosystem', () => ({ muted: !sfxOn || !sfxLevel || (mediaActive && !combatPass && !document.querySelector('.rc-layer')), volume: sfxLevel }));
// Suno background music (originals in references/suno). The main theme loops from the first tap;
// the final theme plays once on the ending and certificate, and loops while the map finale is open.
// When it has ended and the ending is still open, the main theme carries on at 45 % instead of silence.
const musicFiles = { main: './assets/audio/bgm/main-theme.mp3', final: './assets/audio/bgm/final-theme.mp3' };
// final-theme is 0.5 LU louder than main-theme (earshot −15.0 vs −15.5 LUFS): the same heard level for both.
const trims = { main: 1, final: .94 };
let music = null, track = 'main', finalDone = false, mapFinale = false, started = false, film = false;
function syncMusic() {
  const after = track === 'final' && !mapFinale && finalDone, want = mapFinale ? 'final' : after ? 'main' : track;
  // A story or concept film has its own sound: the game music rests while it is open instead of playing underneath.
  const silent = !started || !musicOn || !musicLevel || document.hidden || film;
  if (silent) { if (globalThis.cancelAnimationFrame) cancelAnimationFrame(glide); music?.pause(); return; }
  const loop = want === 'main' || mapFinale;
  if (!music || music.dataset.track !== want) {
    music?.pause();
    music = new Audio(musicFiles[want]); music.dataset.track = want; music.preload = 'auto';
    music.onended = () => { if (music?.dataset.track === 'final' && !mapFinale) { finalDone = true; syncMusic(); } };
  }
  music.loop = loop;
  // Mix standard (_shared/AUDIO-MIX-STANDARD-20261205.md, earshot levels; voices −13.4 LUFS, main-theme −15.5):
  // default size .63 → music −19.5, 6 LU under a voice; activity screens ×.82 → −21.2 (7.8 LU); while a voice plays
  // ×.7 on every screen → −22.6 (9.2 LU); after the final theme the main theme carries on like an activity screen.
  // Changes glide over 0.3 s, never jump. A film rests the music (filmOpen).
  fadeMusic(musicLevel * trims[want] * (mediaActive ? .7 : focus || after ? .82 : 1));
  if (music.paused) music.play().catch(() => {});
}
let focus = false, glide = 0;
function fadeMusic(target) {
  const audio = music, frame = globalThis.requestAnimationFrame; if (frame) cancelAnimationFrame(glide);
  // Gain path first (iPad Safari ignores el.volume; media-gain.js), the same 0.3 s glide; el.volume stays the fallback.
  if (audio && setLevel(audio, target, audio.paused ? 0 : .3)) return;
  if (!audio || audio.paused || !frame) { if (audio) audio.volume = target; return; }
  const from = audio.volume, t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 300); audio.volume = from + (target - from) * k; if (k < 1 && audio === music) glide = requestAnimationFrame(step); };
  glide = requestAnimationFrame(step);
}
function sync() { passVoice(effects.sync); syncMusic(); }
document.addEventListener('visibilitychange', syncMusic);
onGainReady(syncMusic);
globalThis.addEventListener?.('pagehide', () => music?.pause());
export function startMusic() { if (started) return; started = true; effects.unlock(); syncMusic(); }
export function setMusic(next) { if (next === track) return; track = next; if (next === 'final') finalDone = false; syncMusic(); }
export function setMapFinaleMusic(value) { if (mapFinale === value) return; mapFinale = value; if (value) effects.stop(); if (!value && music?.dataset.track === 'final') { music.pause(); music = null; } syncMusic(); }
// musicVolume is a percent; the default is 63 since 2026-12-05 (mix standard). A saved size stays as the learner left it.
// sfxVolume is a percent of the effects level before it became adjustable (100 = unchanged); it scales every effects lane.
export function configureAudio({ music: on = true, sfx = true, musicVolume = 63, sfxVolume = 100 } = {}) {
  musicOn = on !== false; sfxOn = sfx !== false;
  musicLevel = Math.max(0, Math.min(1, (Number.isFinite(musicVolume) ? musicVolume : 63) / 100));
  sfxLevel = Math.max(0, Math.min(1, (Number.isFinite(sfxVolume) ? sfxVolume : 100) / 100));
  sync();
}
export function stopAudio() { effects.stop(); }
export function mediaPriority(value) { mediaActive = value; sync(); }
export function filmOpen(value) { film = !!value; syncMusic(); }
// Activity cues (2026-12-01): one short CC0 recording for each kind of handling (shared library, see assets/CREDITS.md),
// so placing, finding, trying again, starting an experiment and opening a hint no longer share one tone.
// They sound only on activity screens (the map keeps its own cues); the synthesized tone is the fallback.
// Levels (2026-12-05, earshot): heard loudness = file level + this volume (master 1.0). Cues of one kind sit within about
// ±2 LU (activity ≈ −24, map ≈ −25 with the hits at −21/−20, cards ≈ −24…−18 for the rare and full-set jingles).
// retry-v3 is Kenney error_005 −2 dB (CC0; the old retry sounded like a success chime), map-swing-v2 is act-whoosh cut to
// 0.38 s, map-hit-heavy-v2 is +14 dB through a limiter. Volumes above 1 are gains; every cue still peaks under −1 dBTP.
const act = name => `./assets/audio/sfx/act-${name}.mp3`;
const activityCues = {
  connect: [{ url: act('drop'), volume: .62 }], pick: [{ url: act('pick'), volume: .88 }], discover: [{ url: act('found'), volume: .42 }],
  success: [{ url: act('complete'), volume: .38 }], error: [{ url: act('retry-v3'), volume: .87 }], experiment: [{ url: act('whoosh'), volume: .55 }], hint: [{ url: act('page'), volume: .95 }],
};
let activityOn = false;
export function setActivityCues(on) { if (on && !activityOn) effects.preload(Object.values(activityCues).flat().map(part => part.url)); activityOn = !!on; if (focus !== activityOn) { focus = activityOn; syncMusic(); } }
export function playSound(kind = 'tap') { const cue = activityOn && activityCues[kind]; if (!cue || !effects.sample(cue, 'ui')) effects.play(kind); }
// Map villain cues: local CC0 recordings (assets/audio/sfx, see assets/CREDITS.md), one cue per counted hit.
// The swing starts on the input; the hit lands with the hero's strike frame (~75 ms; 2nd hit pitched lower); the exit follows the shrink.
const sfx = name => `./assets/audio/sfx/${name}.mp3`;
const swing = { url: sfx('map-swing-v2'), volume: .62, dur: .38 };
const mapCues = {
  hit1: [swing, { url: sfx('map-hit-1'), at: .075, volume: .7 }],
  hit2: [swing, { url: sfx('map-hit-1'), at: .075, volume: .8, rate: .84 }],
  finish: [swing, { url: sfx('map-hit-heavy-v2'), at: .075, volume: 1.15 }, { url: sfx('map-exit'), at: .34, volume: .55, dur: .85 }],
  contact: [{ url: sfx('map-bump'), volume: 1.12 }],
  appear: [{ url: sfx('map-appear'), volume: .73 }],
  // A new place opens on the map: a soft opening, then small bells 0.12 s later.
  unlock: [{ url: sfx('map-unlock'), volume: .55 }, { url: sfx('map-unlock-chime'), at: .12, volume: .4 }],
};
// Footsteps while the explorer really walks on the map (map.js): two CC0 steps in turn, each a little different in pitch.
// Their own lane: they cut nothing and nothing cuts them. Half as loud under a voice.
const steps = [sfx('map-step-1'), sfx('map-step-2')];
let stepCount = 0;
export function playStep() {
  const rate = .95 * (1 + (Math.random() * 2 - 1) * .06);
  return passVoice(() => effects.sample([{ url: steps[stepCount++ % 2], volume: mediaActive ? .1 : .2, rate, dur: .3 }], 'step'));
}
// Achievement card cues (map-reward-cards.js): the same CC0 library and the same mute and volume rules.
// Fly in and fly to the slot, reveal (the two rarest cards use the longer jingle), land in the slot, full set.
const cardCues = {
  whoosh: [{ url: sfx('card-whoosh'), volume: .7 }],
  reveal: [{ url: sfx('card-reveal'), volume: .6 }],
  epic: [{ url: sfx('card-epic'), volume: .6 }],
  slot: [{ url: sfx('card-slot'), volume: .6 }],
  complete: [{ url: sfx('card-complete'), volume: .6 }],
};
// Returns whether the cue sounds. The full-set jingle (2.43 s) is the all-villains fanfare: the map finale waits for it.
let jingleUntil = 0;
export function playCardCue(name) {
  const on = cardCues[name] ? effects.sample(cardCues[name]) : false;
  if (on && name === 'complete') jingleUntil = performance.now() + 2450;
  return on;
}
export const cardJingleLeft = () => Math.max(0, jingleUntil - performance.now());
export function playMapCue(kind, hits = 0) {
  if (kind === 'ready') { effects.preload([...new Set([...Object.values({ ...mapCues, ...cardCues }).flat().map(part => part.url), ...steps])]); return; }
  const cue = mapCues[kind === 'hit' ? (hits === 2 ? 'hit2' : 'hit1') : kind];
  if (cue) passVoice(() => effects.sample(cue));
}
