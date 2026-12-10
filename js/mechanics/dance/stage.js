// The dance floor (lights, floor, a place for the hint arrow), the dancer
// picker, and two original upbeat loops for the sequencer in ballet/music.js.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { label } from '../../core/i18n.js';
import { dancers } from './dancers.js';

useStyle('dance-stage', `
.game.dance .stage { padding-top: 0; gap: 12px; flex-direction: column; }
.dn-stage { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; min-height: 0;
  background: linear-gradient(#1a0b3d, #4a148c 70%); perspective: 900px; }
.dn-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 20%;
  background: repeating-linear-gradient(90deg, #6a1b9a 0 12%, #8e24aa 12% 24%); box-shadow: inset 0 10px 20px rgba(0,0,0,.35); }
.dn-light { position: absolute; top: -10%; width: 30%; height: 120%; transform-origin: 50% 0;
  background: linear-gradient(rgba(255,255,255,.35), rgba(255,255,255,0) 80%); clip-path: polygon(45% 0, 55% 0, 100% 100%, 0 100%);
  mix-blend-mode: screen; animation: dn-sweep 3.2s ease-in-out infinite alternate; }
.dn-light.b { animation-delay: -1.6s; }
@keyframes dn-sweep { from { transform: rotate(-24deg); } to { transform: rotate(24deg); } }
.dn-arrow { position: absolute; font-size: 64px; pointer-events: none; transform: translate(-50%, -50%); animation: dn-bob .7s ease-in-out infinite alternate; z-index: 5; }
@keyframes dn-bob { to { transform: translate(-50%, -62%); } }
.dn-change { position: absolute; left: 14px; top: 14px; font-size: 48px; width: 92px; height: 92px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); z-index: 6; }
.dn-picker { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; width: 100%; max-width: 900px; }
.dn-pick { background: #fff; border-radius: 26px; box-shadow: var(--shadow); height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 8px; }
.dn-pick .pv { height: 140px; }
.dn-pick .pv svg { height: 100%; width: auto; }
.dn-pick .nm { font-size: 18px; font-weight: 800; }
`);

export function makeStage() {
  const el = h('div', { class: 'dn-stage' },
    h('div', { class: 'dn-light', style: { left: '8%', background: 'linear-gradient(rgba(255,64,129,.45), rgba(255,64,129,0) 80%)' } }),
    h('div', { class: 'dn-light b', style: { left: '62%', background: 'linear-gradient(rgba(79,195,247,.45), rgba(79,195,247,0) 80%)' } }),
    h('div', { class: 'dn-floor' }));
  const arrow = h('div', { class: 'dn-arrow', hidden: true });
  el.append(arrow);
  return {
    el,
    /** The 🎭 button (top left) that brings the dancer picker back. */
    changeButton(onPress) {
      const b = h('button', { class: 'dn-change', 'aria-label': 'change dancer' }, '🎭');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); onPress(); });
      return b;
    },
    /** Show an arrow at a screen point (or hide it with null). */
    arrow(point, glyph) {
      if (!point) { arrow.hidden = true; return; }
      const r = el.getBoundingClientRect();
      arrow.textContent = glyph;
      arrow.style.left = `${point.x - r.left}px`;
      arrow.style.top = `${point.y - r.top}px`;
      arrow.hidden = false;
    },
  };
}

/** Big buttons with a preview of each dancer; resolves with the chosen one. */
export function pickDancer(ctx) {
  return new Promise((resolve) => {
    const grid = h('div', { class: 'dn-picker' }, ...dancers.map((d) => {
      const b = h('button', { class: 'dn-pick' }, h('span', { class: 'pv', html: d.svg() }), h('span', { class: 'nm' }, `${d.icon} ${label(d)}`));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ctx.say(label(d));
        resolve(d);
      });
      return b;
    }));
    ctx.stage.replaceChildren(grid);
  });
}

/** Original loops: a bouncy disco beat and a sunny dance-pop beat. */
export const SONGS = [
  {
    bpm: 112,
    stepsPerBeat: 2,
    lead: [76, null, 79, null, 81, 79, 76, null, 74, null, 76, 79, 76, null, null, null,
      72, null, 74, null, 76, 74, 72, null, 69, null, 72, 74, 72, null, null, null],
    bass: [45, 57, 45, 57, 45, 57, 45, 57, 41, 53, 41, 53, 41, 53, 41, 53,
      43, 55, 43, 55, 43, 55, 43, 55, 40, 52, 40, 52, 40, 52, 40, 52],
    bassType: 'square', bassVol: 0.05, leadType: 'triangle', leadVol: 0.12,
    drums: { kick: 'x...x...', snare: '..x...x.', hat: '.x.x.x.x' },
  },
  {
    bpm: 124,
    stepsPerBeat: 2,
    lead: [72, 74, 76, null, 76, null, 74, 72, 74, null, 74, null, 76, 74, 72, null,
      79, null, 76, null, 74, 76, 72, null, 74, 72, 69, null, 72, null, null, null],
    bass: [48, null, 48, 48, 52, null, 52, 52, 53, null, 53, 53, 55, null, 55, 55],
    chords: [[60, 64, 67], null, null, null, [64, 67, 71], null, null, null, [65, 69, 72], null, null, null, [67, 71, 74], null, null, null],
    bassType: 'sawtooth', bassVol: 0.05, leadType: 'square', leadVol: 0.06,
    drums: { kick: 'x.x.x.x.', snare: '....x...', hat: 'xxxxxxxx' },
  },
];
