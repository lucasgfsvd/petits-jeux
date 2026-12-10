// Toy: a rainbow xylophone. Each bar shows and says its note (do ré mi… /
// ドレミ…), notes fly out of it, and the staff above writes it down as a real
// note. The pictures on the right start a song to play along (piano/play-along.js).
import { h, flash } from '../core/ui.js';
import { sfx, SCALE } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { colors } from '../data/basics.js';
import { NOTE_NAMES } from '../data/tunes.js';
import { musicPhrase } from '../data/phrases-music.js';
import { makeStaff, STAFF_SLOTS } from './piano/staff.js';
import { flyNotes } from './piano/fly.js';
import { makePlayAlong } from './piano/play-along.js';

useStyle('piano', `
.xroom { position: relative; flex: 1; align-self: stretch; display: flex; flex-direction: column; gap: 14px; min-height: 0; }
.xtop { display: flex; gap: 14px; height: clamp(110px, 21vh, 160px); }
.xsongs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.xsong { width: 92px; height: 100%; min-height: 88px; max-height: 96px; border-radius: 20px; background: #fff; box-shadow: var(--shadow);
  font-size: clamp(30px, 5.5vh, 44px); }
.xsong.on { background: var(--accent); transform: scale(1.06); }
.xylo { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 0 1%; }
.xbar {
  flex: 1; max-width: 140px; border-radius: 28px; position: relative;
  border: 10px solid transparent; background-clip: padding-box; /* the gaps between bars play too */
  background: var(--c); box-shadow: inset 0 -10px 0 rgba(0,0,0,.18), var(--shadow); touch-action: none;
  display: grid; place-items: center;
}
.xbar::before, .xbar::after {
  content: ''; position: absolute; left: 50%; width: 18px; height: 18px; margin-left: -9px;
  border-radius: 50%; background: rgba(255,255,255,.75);
}
.xbar::before { top: 14px; }
.xbar::after { bottom: 18px; }
.xbar .xn { font-size: clamp(22px, 4.2vmin, 38px); font-weight: 800; color: #fff; pointer-events: none;
  text-shadow: 0 0 4px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.35); }
.xbar.hit { animation: xhit .3s; }
.xbar.glow { outline: 8px solid #ffd600; outline-offset: 4px; box-shadow: 0 0 30px 14px #ffeb3b, var(--shadow); animation: xglow .9s ease-in-out infinite; }
@keyframes xhit { 40% { transform: scaleY(.94) translateY(6px); filter: brightness(1.25); } }
@keyframes xglow { 50% { filter: brightness(1.2); transform: translateY(-6px); } }
`);

const BARS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown']
  .map((id) => colors.find((c) => c.id === id));
const HEX = BARS.map((c) => c.hex);

export function round(ctx) {
  let lastSay = 0;
  let history = []; // notes played freely, shown on the staff
  const staff = makeStaff();
  const room = h('div', { class: 'xroom' });

  const bars = BARS.map((c, i) => {
    const bar = h('button', { class: 'xbar', style: { height: `${92 - i * 5}%` } },
      h('span', { class: 'xn' }, word(NOTE_NAMES[i])));
    bar.style.setProperty('--c', c.hex);
    bar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.note(SCALE[i]);
      flash(bar, 'hit', 300);
      flyNotes(room, bar, c.hex);
      if (songs.active()) songs.onBar(i);
      else {
        history = [...history, i].slice(-STAFF_SLOTS);
        staff.render(history.map((step) => ({ step, color: HEX[step], say: word(NOTE_NAMES[step]) })), true);
      }
      // Name the note, but don't let speech pile up under fast playing.
      const now = Date.now();
      if (now - lastSay > 450) {
        lastSay = now;
        ctx.say(word(NOTE_NAMES[i]));
      }
    });
    return bar;
  });

  const songs = makePlayAlong(ctx, {
    bars, colors: HEX, staff,
    onEnd: () => { history = []; staff.render([]); },
  });

  room.append(h('div', { class: 'xtop' }, staff.el, songs.el), h('div', { class: 'xylo' }, ...bars));
  ctx.stage.append(room);
  ctx.ask(() => musicPhrase('xylophone'));
  ctx.how = () => ({ move: 'tap', from: bars[2] }); // the showing hand plays a bar, not a song button
  return new Promise(() => {});
}
