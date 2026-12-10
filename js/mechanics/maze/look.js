// The maze drawn: a garden of hedges with sandy paths, the animal (placed
// with the CSS `translate` property, so hint/wiggle animations still apply),
// its food or home at the end, and paw prints where it went.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('maze', `
.mz-board { position: relative; display: grid; border-radius: 26px; overflow: hidden; background: #f3e1b0;
  box-shadow: 0 0 0 10px #7cb342, var(--shadow); }
.mz-cell { box-sizing: border-box; }
.mz-hedge { background: radial-gradient(circle at 30% 30%, #8bc34a 0 22%, transparent 23%),
  radial-gradient(circle at 70% 65%, #7cb342 0 25%, transparent 26%), #558b2f; border-radius: 22%; margin: 2px;
  box-shadow: inset 0 -8px 0 rgba(0,0,0,.18); }
.mz-path { background: #f3e1b0; }
.mz-goal, .mz-animal { position: absolute; left: 0; top: 0; display: grid; place-items: center; line-height: 1; pointer-events: none; }
.mz-goal { animation: mz-shine 1.1s ease-in-out infinite alternate; }
@keyframes mz-shine { from { scale: .92; } to { scale: 1.08; } }
.mz-animal { z-index: 3; }
.mz-goal > span, .mz-animal > span { display: block; filter: drop-shadow(0 6px 4px rgba(0,0,0,.25)); }
.mz-hop > span { animation: mz-hop .4s ease-out; }
@keyframes mz-hop { 40% { translate: 0 -22%; } }
.mz-step { position: absolute; left: 0; top: 0; width: var(--paw); aspect-ratio: 1; border-radius: 50%; background: rgba(141,110,99,.35);
  translate: -50% -50%; pointer-events: none; }
`);

/** Draw maze m (grid.js) for friend (data/mazes.js) into stage, cells of `size` px. */
export function drawBoard(stage, m, friend, size) {
  const board = h('div', { class: 'mz-board', style: {
    width: `${m.cols * size}px`, height: `${m.rows * size}px`,
    gridTemplateColumns: `repeat(${m.cols}, 1fr)`, gridTemplateRows: `repeat(${m.rows}, 1fr)`, '--paw': `${Math.round(size * 0.24)}px` } });
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) board.append(h('div', { class: `mz-cell ${m.open(r, c) ? 'mz-path' : 'mz-hedge'}`, 'data-r': r, 'data-c': c }));
  const centre = (p) => ({ x: (p.c + 0.5) * size, y: (p.r + 0.5) * size });
  const at = (el, p) => { const q = centre(p); el.style.translate = `${q.x - size / 2}px ${q.y - size / 2}px`; };
  const box = { width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.68)}px` };
  const goal = h('div', { class: 'mz-goal', style: box }, h('span', {}, friend.goal));
  const animal = h('div', { class: 'mz-animal', style: box }, h('span', {}, friend.animal));
  at(goal, m.goal);
  at(animal, m.start);
  board.append(goal, animal);
  stage.append(board);

  const prints = new Set();
  return {
    board,
    goal,
    animal,
    centre,
    /** The cell under a screen point (null outside the board). */
    cellAt(p) {
      const b = board.getBoundingClientRect();
      const r = Math.floor((p.y - b.top) / size);
      const c = Math.floor((p.x - b.left) / size);
      return r >= 0 && c >= 0 && r < m.rows && c < m.cols ? { r, c } : null;
    },
    /** A paw print on a cell the animal walked through. */
    print(p) {
      const k = `${p.r},${p.c}`;
      if (prints.has(k)) return;
      prints.add(k);
      const q = centre(p);
      board.insertBefore(h('div', { class: 'mz-step', style: { left: `${q.x}px`, top: `${q.y}px` } }), goal);
    },
    /** Where the animal's box goes for cell p (a CSS translate). */
    spot: (p) => { const q = centre(p); return `${q.x - size / 2}px ${q.y - size / 2}px`; },
  };
}
