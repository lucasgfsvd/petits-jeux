// The music board of the "repeat after me" game: a few big xylophone bars
// (the same colour per note as the xylophone toy), each showing and playing its
// note. A board = { el, pads: [element], light(i, byChild) → Promise, word(i) }.
import { h, flash, sleep } from '../../core/ui.js';
import { sfx, SCALE } from '../../core/sfx.js';
import { useStyle } from '../../core/style.js';
import { word as wordOf } from '../../core/i18n.js';
import { colors } from '../../data/basics.js';
import { NOTE_NAMES } from '../../data/tunes.js';

useStyle('simon-bells', `
.sm-bells { flex: 1; align-self: stretch; display: flex; align-items: center; justify-content: center; gap: 3%; padding: 0 4%;
  border-radius: 28px; background: radial-gradient(circle at 50% 0%, #fff8e1, #ffe0b2); box-shadow: var(--shadow); min-height: 0; }
.sm-bar { flex: 1; max-width: 150px; border-radius: 22px; background: var(--c); position: relative; touch-action: none;
  box-shadow: inset 0 -12px 0 rgba(0,0,0,.18), 0 8px 0 rgba(0,0,0,.15); display: grid; place-items: center; transition: filter .15s; }
.sm-bar .n { font-size: clamp(26px, 5vmin, 44px); font-weight: 800; color: #fff; pointer-events: none;
  text-shadow: 0 0 4px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.35); }
.sm-bar.lit { filter: brightness(1.35) saturate(1.2); transform: translateY(6px) scaleY(.97);
  box-shadow: 0 0 40px 16px #fff, inset 0 -12px 0 rgba(0,0,0,.18); }
`);

// Same colours as the xylophone toy (piano.js): do red, ré orange, mi yellow…
const BAR_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

/** n bars: do, ré, mi… */
export function makeBells(n) {
  const notes = Array.from({ length: n }, (_, i) => i);
  const pads = notes.map((i) => {
    const bar = h('button', { class: 'sm-bar', 'data-pad': i, style: { height: `${90 - i * 7}%` } },
      h('span', { class: 'n' }, wordOf(NOTE_NAMES[i])));
    bar.style.setProperty('--c', colors.find((c) => c.id === BAR_COLORS[i]).hex);
    return bar;
  });
  return {
    el: h('div', { class: 'sm-bells' }, ...pads),
    pads,
    gap: 520, // ms between two notes of the pattern
    async light(i) {
      sfx.note(SCALE[i], 0.45);
      pads[i].classList.add('lit');
      await sleep(330);
      pads[i].classList.remove('lit');
      flash(pads[i], 'hit', 200);
    },
    word: () => null, // the bars show their note; the pattern is the music
  };
}
