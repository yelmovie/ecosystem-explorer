// Shared frame of the full-screen mini-games (2026-12-24). Each game owns its stage and its rules; the frame owns the
// title, the counter, the spoken line, the way out (✕, Escape, the tablet's Back button) and the guard against the
// second tap of a bounced finger. No timer and no score loss in any game: a wrong try only says why.
export function openMini({ title, cls = '', prefix, lines, reduced = false, say = () => {}, sound = () => {}, onClose = () => {} }) {
  const layer = document.createElement('div'), before = document.activeElement, opened = performance.now();
  layer.className = `mini-layer ${cls}`;
  layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', title);
  layer.innerHTML = `<header class="mini-head"><b class="mini-title">${title}</b><span class="mini-count" aria-live="polite"></span>
<button type="button" class="mini-close" aria-label="닫기">✕</button></header><div class="mini-stage"></div>
<p class="mini-say" role="status"><i aria-hidden="true"></i><span></span></p>`;
  document.body.append(layer);
  const $ = s => layer.querySelector(s), timers = new Set();
  let voiceTimer = 0;
  const still = reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
  layer.classList.toggle('mini-still', still);
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (layer.isConnected) fn(); }, ms); timers.add(t); return t; };
  // The line shows at once; its voice waits `after` ms so it does not start on top of a sound cue.
  const tell = (key, { after = 0, tag = '' } = {}) => {
    $('.mini-say span').innerHTML = (tag ? `<b>${tag}</b> ` : '') + lines[key];
    clearTimeout(voiceTimer); voiceTimer = later(() => say(`${prefix}-${key}`), after);
  };
  // A small shower of stars where something went right (x, y in viewport px).
  const burst = (x, y, n = 12) => {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'), a = Math.PI * 2 * i / n + Math.random() * .5, r = 60 + Math.random() * 70;
      s.className = 'mini-star'; s.style.cssText = `left:${x}px;top:${y}px;--h:${40 + i * 9 % 90}`;
      layer.append(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r + 30}px)) scale(1.1) rotate(200deg)`, opacity: 0 }],
        { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.4,1)' }).finished.then(() => s.remove(), () => s.remove());
    }
  };
  const close = () => {
    if (!layer.isConnected) return;
    timers.forEach(clearTimeout); layer.remove();
    document.removeEventListener('keydown', key); removeEventListener('hashchange', close);
    onClose(); if (before?.isConnected) before.focus({ preventScroll: true });
  };
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const stops = [...layer.querySelectorAll('button:not(:disabled):not([hidden]),[tabindex="0"]')], first = stops[0], last = stops.at(-1);
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); }
  };
  document.addEventListener('keydown', key); addEventListener('hashchange', close);
  $('.mini-close').addEventListener('click', e => { if (!(e.detail && e.timeStamp - opened < 300)) close(); });
  return { layer, stage: $('.mini-stage'), still, sound, tell, later, burst, close,
    early: e => e.timeStamp - opened < 300, // the bounced second tap of the button that opened the game
    count: text => { $('.mini-count').textContent = text; } };
}
