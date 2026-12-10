// The train table: grass, the route's track squares (some missing: dashed
// gaps with a faint picture of the piece that fits), the depot siding on the
// left and the station on the right. Positions are in cells; `cell` is px.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { trainWords } from '../../data/phrases-train.js';
import { trackSvg } from './track.js';

useStyle('train-board', `
.tn-board { position: relative; flex: none; border-radius: 24px; background: #aed581; box-shadow: var(--shadow);
  background-image: radial-gradient(#9ccc65 2px, transparent 3px); background-size: 28px 28px; }
.tn-sq { position: absolute; display: grid; }
.tn-svg, .tn-ghost { width: 100%; height: 100%; }
.tn-ghost { opacity: .22; }
.tn-gap { border: 5px dashed #fff; border-radius: 16px; box-sizing: border-box; background: rgba(255,255,255,.25); }
.tn-gap.filled { border: 0; background: none; animation: bounce .4s; }
.tn-siding { position: absolute; pointer-events: none;
  background: linear-gradient(transparent 30%, #546e7a 30% 36%, transparent 36% 64%, #546e7a 64% 70%, transparent 70%),
    linear-gradient(90deg, #8d6e63 0 53%, transparent 53%) 0 50% / calc(var(--c) * .17) 44% repeat-x; }
.tn-station { position: absolute; display: grid; place-items: end center; }
.tn-station .roof { position: absolute; left: 4%; right: 4%; top: 2%; height: 16%; border-radius: 12px 12px 4px 4px; background: #e53935; box-shadow: var(--shadow); }
.tn-station .post { position: absolute; top: 14%; bottom: 8%; width: 7%; background: #6d4c41; border-radius: 4px; }
.tn-station .flag { position: absolute; top: -26%; font-size: calc(var(--c) * .32); line-height: 1; }
`);

/** route: from route.js; gaps: the cells left empty; wagons: cars behind the engine. */
export function makeBoard(route, cols, rows, gaps, { cell, left }) {
  const width = (left + cols + 1) * cell;
  const el = h('div', { class: 'tn-board', style: { width: `${width}px`, height: `${rows * cell}px`, '--c': `${cell}px` } });
  const box = (x, y, w = 1, hh = 1) => ({ left: `${(left + x) * cell}px`, top: `${y * cell}px`, width: `${w * cell}px`, height: `${hh * cell}px` });
  el.append(h('div', { class: 'tn-siding', style: box(-left, route.r0, left) }));
  el.append(h('div', { class: 'tn-siding', style: box(cols, route.r1) }));
  const holes = [];
  for (const k of route.cells) {
    const gap = gaps.includes(k);
    const sq = h('div', { class: `tn-sq${gap ? ' tn-gap' : ''}`, style: box(k.c, k.r) }, trackSvg(k.shape, gap ? 'tn-ghost' : 'tn-svg'));
    if (gap) { sq.dataset.shape = k.shape; holes.push(sq); } else speakable(sq, word(trainWords.rails));
    el.append(sq);
  }
  const station = speakable(h('div', { class: 'tn-station', style: box(cols, route.r1) },
    h('div', { class: 'post', style: { left: '10%' } }), h('div', { class: 'post', style: { right: '10%' } }),
    h('div', { class: 'roof' }), h('span', { class: 'flag' }, '🚩')), word(trainWords.station));
  el.append(station);
  return {
    el,
    holes,
    station,
    /** Cell units (x from the track's left edge) → px inside the board. */
    px: (p) => ({ x: (left + p.x) * cell, y: p.y * cell }),
  };
}
