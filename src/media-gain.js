// iPad Safari ignores HTMLMediaElement.volume (2026-12-06): the music and the film sound take their size from a Web Audio
// GainNode instead. One shared AudioContext, each element routed once. Without Web Audio, for media from another origin,
// before the context runs, or if routing fails, setLevel returns false and the caller keeps using el.volume as before.
let context = null;
const routes = new WeakMap(), ready = new Set();
function wake() { if (context && context.state !== 'running') context.resume().then(() => ready.forEach(fn => fn())).catch(() => {}); }
function shared() {
  if (context) return context;
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctor || !Ctor.prototype?.createMediaElementSource || globalThis.navigator?.userActivation?.hasBeenActive === false) return null;
  try { context = new Ctor(); } catch { return null; }
  // The first touch or click (and coming back to the tab) starts or resumes it; routed elements are silent while it is suspended.
  for (const type of ['pointerdown', 'keydown', 'touchend']) globalThis.addEventListener?.(type, wake, { capture: true, passive: true });
  globalThis.document?.addEventListener?.('visibilitychange', () => { if (!document.hidden) wake(); });
  wake();
  return context;
}
const sameOrigin = el => { try { return new URL(el.currentSrc || el.src, location.href).origin === location.origin; } catch { return false; } };
function route(el) {
  if (routes.has(el)) return routes.get(el);
  const c = sameOrigin(el) && shared();
  if (!c || c.state !== 'running') return null; // not cached: try again once the context runs
  let gain = null;
  // The gain takes over the size el.volume had, so switching paths never jumps.
  try { const source = c.createMediaElementSource(el); gain = c.createGain(); gain.gain.value = el.volume; source.connect(gain); gain.connect(c.destination); el.volume = 1; }
  catch { gain = null; }
  routes.set(el, gain);
  return gain;
}
// Sets the element's size through its gain, gliding over `ramp` seconds. Returns false when the caller must use el.volume.
export function setLevel(el, value, ramp = 0) {
  const gain = el && route(el); if (!gain) return false;
  const g = gain.gain, now = gain.context?.currentTime ?? context.currentTime;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
  if (ramp > 0) g.linearRampToValueAtTime(value, now + ramp); else g.setValueAtTime(value, now);
  return true;
}
// Runs fn whenever the shared context starts running, so a size set before then can move onto the gain path.
export function onGainReady(fn) { ready.add(fn); }
