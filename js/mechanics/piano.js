// Toy: a rainbow xylophone. Each bar plays a note and says its colour.
import { h, flash } from '../core/ui.js';
import { sfx, SCALE } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { label } from '../core/i18n.js';
import { colors } from '../data/basics.js';
import { phrase } from '../data/phrases.js';

useStyle('piano', `
.xylo { flex: 1; align-self: stretch; display: flex; align-items: center; justify-content: center; gap: 2%; padding: 0 2%; }
.xbar {
  flex: 1; max-width: 120px; border-radius: 18px; position: relative;
  background: var(--c); box-shadow: inset 0 -10px 0 rgba(0,0,0,.18), var(--shadow); touch-action: none;
}
.xbar::before, .xbar::after {
  content: ''; position: absolute; left: 50%; width: 18px; height: 18px; margin-left: -9px;
  border-radius: 50%; background: rgba(255,255,255,.75);
}
.xbar::before { top: 14px; }
.xbar::after { bottom: 18px; }
.xbar.hit { animation: xhit .3s; }
@keyframes xhit { 40% { transform: scaleY(.94) translateY(6px); filter: brightness(1.25); } }
`);

const BARS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown']
  .map((id) => colors.find((c) => c.id === id));

export function round(ctx) {
  let lastSay = 0;
  const bars = BARS.map((c, i) => {
    const bar = h('button', { class: 'xbar', style: { height: `${88 - i * 5}%` } });
    bar.style.setProperty('--c', c.hex);
    bar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.note(SCALE[i]);
      flash(bar, 'hit', 300);
      const now = Date.now();
      // Name the colour, but don't let speech pile up under fast playing.
      if (now - lastSay > 450) {
        lastSay = now;
        ctx.say(label(c));
      }
    });
    return bar;
  });
  ctx.stage.append(h('div', { class: 'xylo' }, ...bars));
  ctx.ask(() => phrase('playMusic'));
  return new Promise(() => {});
}
