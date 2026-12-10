// The picture bubble next to 🔊: what the game asks for, as a picture (the
// animal, the colour, the number of dots). It appears 4 s after the question,
// at once when the voice is off, so the game works on a silent plane.
// Touching it says the question again.
import { h, flash } from './ui.js';
import { useStyle } from './style.js';
import { voiceOff } from './speech.js';

useStyle('bubble', `
.ask-pic { min-width: 96px; height: 96px; padding: 0 10px; border-radius: 30px; background: #fff; box-shadow: var(--shadow);
  border: 5px solid var(--accent); font-size: 58px; line-height: 1; display: grid; grid-auto-flow: column; place-items: center; gap: 4px;
  opacity: 0; transform: scale(.4); transition: opacity .3s, transform .3s; pointer-events: none; overflow: hidden; max-width: 40vw; }
.ask-pic.show { opacity: 1; transform: scale(1); pointer-events: auto; }
.ask-pic.pop { animation: bounce .5s 2 alternate; }
.ask-pic svg, .ask-pic img { width: 74px; height: 74px; }
.ask-pic .emo, .ask-pic .glyph { font-size: 62px; line-height: 1; }
.ask-pic .swatch { width: 66px; height: 66px; border-radius: 50%; box-shadow: inset 0 -6px 0 rgba(0,0,0,.15); }
.bar-group { display: flex; gap: 14px; align-items: center; }
`);

const DELAY_MS = 4000;

const render = (p) => {
  const v = typeof p === 'function' ? p() : p;
  if (v == null || v === '') return null;
  return v instanceof Node ? v.cloneNode(true) : document.createTextNode(String(v));
};

/** → { el, show(picture), clear() } */
export function makeBubble(onTap) {
  const el = h('button', { class: 'ask-pic', 'aria-label': 'question' });
  let timer = null;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); flash(el, 'pop', 1000); onTap(); });
  const clear = () => { clearTimeout(timer); el.classList.remove('show'); el.replaceChildren(); };
  return {
    el,
    clear,
    show(picture) {
      clear();
      const node = render(picture);
      if (!node) return;
      el.append(node);
      timer = setTimeout(() => { el.classList.add('show'); flash(el, 'pop', 1000); }, voiceOff() ? 0 : DELAY_MS);
    },
  };
}

/** A round colour swatch for colour questions. */
export const swatch = (hex) => h('span', { class: 'swatch', style: { background: hex } });

/** n dots (or n copies of an emoji) for counting questions. */
export const dotsOf = (n, e = '●') => h('span', { style: { fontSize: n > 3 ? '30px' : '40px', lineHeight: '1', maxWidth: '200px', whiteSpace: 'normal' } }, e.repeat(n));
