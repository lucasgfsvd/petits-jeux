// No dead touch: a touch in the play area that nothing in the game answered
// (no sound, no word, nothing on screen changed) still gets an answer — a
// small ripple with a soft sound where the finger was, and the nearest thing
// that can be touched hops, to say "touch me". One place for every game.
import { h } from './ui.js';
import { useStyle } from './style.js';
import { sfx, soundCount } from './sfx.js';
import { speechCount } from './speech.js';

useStyle('touch-feedback', `
.tf-ripple { position: fixed; z-index: 8500; pointer-events: none; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
  border: 7px solid rgba(255,152,0,.9); background: rgba(255,213,79,.3); box-shadow: 0 0 0 3px #fff; }
.tf-hop { animation: tf-hop .55s ease-out !important; }
@keyframes tf-hop { 30% { scale: 1.18; } 60% { scale: .95; } 100% { scale: 1; } }
`);

const WAIT_MS = 160;
const TOUCHABLE = '[data-grab], .draggable, [data-tap], .card, button, [data-say]';
// things carried with grab.js answer themselves (a tap lifts, a drag carries)
const SKIP = 'canvas, .bar, [data-no-ripple], [data-grab]';

function nearest(stage, p) {
  let best = null;
  let bestD = Infinity;
  for (const el of stage.querySelectorAll(TOUCHABLE)) {
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 20 || getComputedStyle(el).visibility === 'hidden') continue;
    const dx = Math.max(r.left - p.x, 0, p.x - r.right);
    const dy = Math.max(r.top - p.y, 0, p.y - r.bottom);
    const d = Math.hypot(dx, dy);
    if (d < bestD) { bestD = d; best = el; }
  }
  return best;
}

function ripple(screen, p) {
  const r = h('div', { class: 'tf-ripple', style: { left: `${p.x}px`, top: `${p.y}px` } });
  screen.append(r);
  r.animate([{ transform: 'scale(.45)', opacity: 1 }, { transform: 'scale(1)', opacity: .9, offset: .6 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 650, easing: 'ease-out' })
    .onfinish = () => r.remove();
}

/** Watch the play area of one game screen. */
export function watchDeadTouches(screen, stage, alive) {
  let muts = 0;
  const mo = new MutationObserver((list) => { muts += list.length; });
  mo.observe(stage, { subtree: true, childList: true, attributes: true, characterData: true });
  // capture phase: the counters are read BEFORE the game's own handler answers
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest?.(SKIP)) return;
    const before = { m: muts, s: soundCount(), v: speechCount() };
    const p = { x: e.clientX, y: e.clientY };
    setTimeout(() => {
      if (!alive() || muts !== before.m || soundCount() !== before.s || speechCount() !== before.v) return;
      ripple(screen, p);
      sfx.soft();
      const el = nearest(stage, p);
      if (el) {
        el.classList.remove('tf-hop');
        void el.offsetWidth;
        el.classList.add('tf-hop');
        setTimeout(() => el.classList.remove('tf-hop'), 600);
      }
    }, WAIT_MS);
  }, true);
  return () => mo.disconnect();
}
