// A little musical staff (treble clef) that draws xylophone notes as real
// notes, each in the colour of its bar. render() takes the notes to show:
// [{ step: 0…7 (do…high do), color, state: ''|'now'|'done'|'todo', say }].
// Written an octave low (do = middle C, on its ledger line), as children's
// songbooks do for the glockenspiel.
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';

useStyle('piano-staff', `
.xstaff { flex: 1; min-width: 0; height: 100%; background: #fff; border-radius: 22px; box-shadow: var(--shadow); }
.xstaff svg { width: 100%; height: 100%; display: block; }
.xstaff .ln { stroke: #5d4037; stroke-width: 2; }
.xstaff .clef { font-size: 118px; fill: #5d4037; font-family: 'Apple Symbols', 'Noto Music', serif; }
.xstaff .nt { transform-box: fill-box; transform-origin: center; }
.xstaff .nt.todo { opacity: .38; }
.xstaff .nt.now { animation: xnow .8s ease-in-out infinite; }
.xstaff .nt.fresh { animation: xfresh .35s ease-out; }
@keyframes xnow { 50% { transform: scale(1.3); } }
@keyframes xfresh { from { transform: translateY(-14px) scale(1.5); opacity: .2; } }
`);

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const TOP = 40; // top staff line
const GAP = 16; // between lines
const BOTTOM = TOP + 4 * GAP; // mi sits on it
const X0 = 120; // first note
const DX = 58;
export const STAFF_SLOTS = Math.floor((W - X0) / DX) + 1;

function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.append(n);
  return n;
}

const yOf = (step) => BOTTOM - (step - 2) * (GAP / 2);

function drawNote(svg, x, { step, color, state, say, beats = 1 }) {
  const g = el('g', { class: `nt ${state || ''}` }, svg);
  const y = yOf(step);
  if (step === 0) el('line', { x1: x - 18, x2: x + 18, y1: y, y2: y, class: 'ln' }, g);
  const up = step < 6;
  const sx = up ? x + 10 : x - 10;
  el('line', { x1: sx, x2: sx, y1: y, y2: up ? y - 46 : y + 46, stroke: '#5d4037', 'stroke-width': 3 }, g);
  const hollow = beats >= 2;
  el('ellipse', {
    cx: x, cy: y, rx: 12, ry: 8.5, transform: `rotate(-22 ${x} ${y})`,
    fill: hollow ? '#fff' : color, stroke: hollow ? color : '#0004', 'stroke-width': hollow ? 4.5 : 1.5,
  }, g);
  if (beats === 0.5) {
    const ty = up ? y - 46 : y + 46;
    el('path', { d: `M${sx} ${ty} q 14 ${up ? 10 : -10} 10 ${up ? 26 : -26}`, fill: 'none', stroke: '#5d4037', 'stroke-width': 3 }, g);
  }
  if (say) speakable(g, say);
  return g;
}

export function makeStaff() {
  const box = document.createElement('div');
  box.className = 'xstaff';
  const svg = el('svg', { viewBox: `0 0 ${W} 150`, preserveAspectRatio: 'xMidYMid meet' }, box);
  const base = () => {
    svg.replaceChildren();
    for (let i = 0; i < 5; i++) el('line', { x1: 10, x2: W - 10, y1: TOP + i * GAP, y2: TOP + i * GAP, class: 'ln' }, svg);
    const clef = el('text', { x: 14, y: BOTTOM + 16, class: 'clef' }, svg);
    clef.textContent = '𝄞';
  };
  base();

  return {
    el: box,
    /** Draw these notes left to right (at most STAFF_SLOTS). freshLast pops the last one in. */
    render(notes, freshLast = false) {
      base();
      notes.slice(-STAFF_SLOTS).forEach((n, i, arr) => {
        const g = drawNote(svg, X0 + i * DX, n);
        if (freshLast && i === arr.length - 1) g.classList.add('fresh');
      });
    },
  };
}
