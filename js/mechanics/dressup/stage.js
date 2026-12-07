// The K-pop-style stage: lights, an upbeat synthesised tune, and the
// character dancing a new move on every bar. Touch the stage to cheer.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { makePhrase } from '../../data/phrases-make.js';
import { startMusic, stepSeconds, POP_SONG } from '../ballet/music.js';
import { makeFigure } from './figure.js';

useStyle('dressup-stage', `
.dz-stage { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; min-height: 0;
  background: radial-gradient(ellipse at 50% 100%, #4a148c 0, #1a0033 60%, #0d001a 100%); }
.dz-beam { position: absolute; top: -10%; width: 34%; height: 120%; transform-origin: 50% 0; opacity: .35; mix-blend-mode: screen;
  clip-path: polygon(45% 0, 55% 0, 100% 100%, 0 100%); animation: dz-sweep 4s ease-in-out infinite alternate; }
@keyframes dz-sweep { from { transform: rotate(-22deg); } to { transform: rotate(22deg); } }
.dz-floor { position: absolute; left: 10%; right: 10%; bottom: 3%; height: 12%; border-radius: 50%; background: radial-gradient(#fff6, transparent 70%); }
.dz-dancer { position: absolute; left: 50%; bottom: 6%; height: 82%; transform: translateX(-50%); }
.dz-dancer .figure-wrap { height: 100%; animation: dz-bounce var(--beat) ease-in-out infinite; }
@keyframes dz-bounce { 50% { transform: translateY(-4%); } }
.dz-dancer .figure-wrap.spin { animation: dz-spin calc(var(--beat) * 4) ease-in-out; }
@keyframes dz-spin { to { transform: rotateY(360deg); } }
.mv-armsup .arm-l { transform: rotate(150deg); } .mv-armsup .arm-r { transform: rotate(-150deg); }
.mv-wave-r .arm-r { transform: rotate(-135deg); } .mv-wave-l .arm-l { transform: rotate(135deg); }
.mv-point .arm-r { transform: rotate(-95deg); } .mv-point .leg-l { transform: rotate(14deg); }
.mv-kick-l .leg-l { transform: rotate(32deg); } .mv-kick-l .arm-r { transform: rotate(-60deg); }
.mv-kick-r .leg-r { transform: rotate(-32deg); } .mv-kick-r .arm-l { transform: rotate(60deg); }
.dz-fx { position: absolute; font-size: 44px; pointer-events: none; animation: dz-up 1.4s ease-out forwards; }
@keyframes dz-up { to { transform: translateY(-160px) scale(1.4); opacity: 0; } }
.dz-back { position: absolute; left: 14px; top: 14px; font-size: 42px; width: 80px; height: 80px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); z-index: 3; }
`);

const MOVES = ['mv-armsup', 'mv-wave-r', 'mv-kick-l', 'mv-point', 'mv-wave-l', 'mv-kick-r', 'spin', 'mv-armsup'];
const BEAMS = ['#ff4081', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb'];

/** Show the stage; resolves when ⬅️ is touched. */
export function showStage(ctx, look) {
  return new Promise((resolve) => {
    const beat = stepSeconds(POP_SONG) * 2;
    const fig = makeFigure(look);
    const dancer = h('div', { class: 'dz-dancer' }, fig);
    const stage = h('div', { class: 'dz-stage', style: { '--beat': `${beat}s` } },
      ...BEAMS.map((c, i) => h('div', { class: 'dz-beam', style: { left: `${i * 18 - 2}%`, background: `linear-gradient(${c}, transparent)`, animationDelay: `${-i * 0.9}s` } })),
      h('div', { class: 'dz-floor' }), dancer);
    const stop = startMusic(ctx, POP_SONG);
    let m = 0;
    const timer = setInterval(() => {
      if (!ctx.alive) { clearInterval(timer); return; }
      const move = MOVES[m++ % MOVES.length];
      fig.className = 'figure-wrap';
      void fig.offsetWidth;
      fig.classList.add(move);
    }, beat * 4 * 1000);

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.dz-back')) return;
      const r = stage.getBoundingClientRect();
      const fx = h('span', { class: 'dz-fx', style: { left: `${e.clientX - r.left - 22}px`, top: `${e.clientY - r.top - 22}px` } }, pickOne(['💖', '⭐', '✨', '🎵', '💜', '🌟']));
      stage.append(fx);
      setTimeout(() => fx.remove(), 1500);
      sfx.pop();
      if (Math.random() < 0.3) ctx.say(makePhrase('cheer'));
    });
    const back = h('button', { class: 'dz-back', 'aria-label': 'back' }, '⬅️');
    back.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      clearInterval(timer);
      stop();
      resolve();
    });
    stage.append(back);
    ctx.stage.replaceChildren(stage);
    ctx.ask(() => makePhrase('onStage'));
  });
}
