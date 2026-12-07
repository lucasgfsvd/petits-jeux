// The drum song's lane: the pads coming next, as coloured dots in a row; the
// first one (big, bouncing) is the pad to tap now — the drums' little "staff".
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { drumPads } from '../../data/fun-things.js';
import { PATTERN } from './song.js';

useStyle('drum-lane', `
.drum-lane { display: flex; align-items: center; gap: 8px; min-height: 64px; padding: 4px 14px; border-radius: 40px; background: #fff2; }
.drum-lane:empty { display: none; }
.drum-dot { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-size: 22px;
  background: var(--c); border: 3px solid #fff8; opacity: .7; }
.drum-dot.now { width: 58px; height: 58px; font-size: 32px; opacity: 1; border-color: #fff; animation: drum-now .6s ease-in-out infinite; }
@keyframes drum-now { 50% { transform: scale(1.12); } }
`);

const AHEAD = 7;
const byId = Object.fromEntries(drumPads.map((p) => [p.id, p]));

export function makeLane() {
  const el = h('div', { class: 'drum-lane' });
  return {
    el,
    /** Beat i is playing: show it and the ones after it. */
    show(i) {
      el.replaceChildren(...PATTERN.slice(i, i + AHEAD).map((id, k) =>
        h('span', { class: `drum-dot${k === 0 ? ' now' : ''}`, style: { '--c': byId[id].color } }, byId[id].e)));
    },
    clear: () => el.replaceChildren(),
  };
}
