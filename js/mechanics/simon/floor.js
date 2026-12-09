// The dance-floor board of the "repeat after me" game, like the light-up
// dance mats: coloured tiles around a star, and the child's own dress-up
// character hopping from tile to tile. Each tile plays a note and says its
// colour. Same board shape as bells.js: { el, pads, light(i), word(i) }.
import { h, sleep } from '../../core/ui.js';
import { sfx, SCALE } from '../../core/sfx.js';
import { useStyle } from '../../core/style.js';
import { label } from '../../core/i18n.js';
import { get } from '../../core/store.js';
import { colors } from '../../data/basics.js';
import { figureSvg, defaultLook } from '../dressup/figure.js';

useStyle('simon-floor', `
.sm-room { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; min-height: 0;
  background: linear-gradient(#1a0b3d, #4a148c 60%, #311b92); display: grid; place-items: center; perspective: 900px; }
.sm-mat { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); gap: 12px;
  width: min(74vh, 86%); aspect-ratio: 1; transform: rotateX(38deg) translateY(4%); transform-style: preserve-3d;
  padding: 14px; border-radius: 26px; background: #263238; box-shadow: 0 30px 50px rgba(0,0,0,.5); }
.sm-tile { border-radius: 18px; background: var(--c); opacity: .55; touch-action: none; transition: opacity .12s, filter .12s;
  box-shadow: inset 0 -8px 0 rgba(0,0,0,.25); }
.sm-tile.lit { opacity: 1; filter: brightness(1.3); box-shadow: 0 0 40px 12px var(--c), inset 0 0 0 6px #fff; }
.sm-star { display: grid; place-items: center; font-size: clamp(30px, 6vh, 56px); opacity: .7; }
.sm-hopper { position: absolute; width: clamp(60px, 11vh, 100px); pointer-events: none; z-index: 3;
  transform: translate(-50%, -92%); transition: left .28s ease-in-out, top .28s ease-in-out; }
.sm-hopper svg { width: 100%; height: auto; display: block; overflow: visible; }
.sm-hopper.hop svg { animation: sm-hop .3s ease-out; }
@keyframes sm-hop { 45% { transform: translateY(-30%) scaleY(1.05); } }
`);

// Where the tiles go in the 3×3 mat, in order (the middle is the star):
// first the cross (up, left, right, down), then the corners.
const SLOTS = [1, 3, 5, 7, 0, 2, 6, 8];
const TILE_COLORS = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'white'];
const NOTES = [0, 2, 4, 7, 1, 5, 3, 6]; // indexes into SCALE: a happy chord first

/** n tiles (4…8). */
export function makeFloor(n) {
  const cells = Array.from({ length: 9 }, (_, k) => (k === 4 ? h('div', { class: 'sm-star' }, '⭐') : h('div')));
  const tiles = TILE_COLORS.slice(0, n).map((id, i) => {
    const c = colors.find((x) => x.id === id);
    const t = h('button', { class: 'sm-tile', 'data-pad': i, style: { '--c': c.hex } });
    t.color = c;
    cells[SLOTS[i]] = t;
    return t;
  });
  const mat = h('div', { class: 'sm-mat' }, ...cells);
  const hopper = h('div', { class: 'sm-hopper', html: figureSvg(get('dressLook') || defaultLook()) });
  const room = h('div', { class: 'sm-room' }, mat, hopper);

  /** Move the character onto a cell (screen position of its centre). */
  function landOn(cell) {
    const r = cell.getBoundingClientRect();
    const box = room.getBoundingClientRect();
    hopper.style.left = `${r.left + r.width / 2 - box.left}px`;
    hopper.style.top = `${r.top + r.height * 0.6 - box.top}px`;
    hopper.classList.remove('hop');
    void hopper.offsetWidth;
    hopper.classList.add('hop');
  }
  requestAnimationFrame(() => landOn(cells[4]));

  return {
    el: room,
    pads: tiles,
    gap: 950, // ms between two steps of the pattern (the colour is said)
    async light(i) {
      sfx.note(SCALE[NOTES[i]], 0.4);
      landOn(tiles[i]);
      tiles[i].classList.add('lit');
      await sleep(420);
      tiles[i].classList.remove('lit');
    },
    word: (i) => label(tiles[i].color),
    home: () => landOn(cells[4]),
  };
}
