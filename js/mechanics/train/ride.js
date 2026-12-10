// The train: an engine and its wagons (passengers or cargo riding on top),
// waiting on the siding, then running along the built track to the station,
// where the riders hop off.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sparkle } from '../../core/celebrate.js';
import { trainSfx } from './sounds.js';

useStyle('train-ride', `
.tn-car { position: absolute; left: 0; top: 0; display: grid; place-items: center; z-index: 5; }
.tn-car .body { line-height: 1; }
.tn-engine .body { scale: -1 1; } /* the engine picture faces left: turn it to the right */
.tn-engine.hop .body { animation: tn-hop .3s 2; }
@keyframes tn-hop { 50% { translate: 0 -14%; } }
.tn-rider { position: absolute; top: -18%; line-height: 1; pointer-events: none; }
.tn-puff { position: absolute; pointer-events: none; z-index: 6; line-height: 1; }
`);

const CAR = 0.72; // car size, in cells
export const GAP = 0.68; // from one car's centre to the next

/** → { engine, go(): Promise (resolves at the station) } */
export function makeTrain(board, way, { cell, wagons, load }) {
  const size = CAR * cell;
  const car = (cls, pic, rider) => {
    const el = h('div', { class: `tn-car ${cls}`, style: { width: `${size}px`, height: `${size}px`, margin: `${-size / 2}px 0 0 ${-size / 2}px` } },
      h('span', { class: 'body', style: { fontSize: `${size * 0.82}px` } }, pic),
      rider ? h('span', { class: 'tn-rider', style: { fontSize: `${size * 0.46}px` } }, rider) : null);
    board.el.append(el);
    return el;
  };
  const engine = car('tn-engine', '🚂');
  const cars = [engine, ...load.slice(0, wagons).map((r) => car('tn-wagon', '🚃', r))];
  const put = (el, s) => { const p = board.px(way.at(s)); el.style.translate = `${p.x}px ${p.y}px`; };
  cars.forEach((el, k) => put(el, -k * GAP));

  return {
    engine,
    async go() {
      const ms = Math.max(3500, way.length * 520);
      const chug = setInterval(() => (engine.isConnected ? trainSfx.chug() : clearInterval(chug)), 260);
      const puffs = setInterval(() => {
        if (!engine.isConnected) { clearInterval(puffs); return; }
        const b = engine.getBoundingClientRect();
        const r = board.el.getBoundingClientRect();
        const p = h('span', { class: 'tn-puff', style: { left: `${b.left - r.left + b.width * 0.55}px`, top: `${b.top - r.top}px`, fontSize: `${size * 0.4}px` } }, '☁️');
        board.el.append(p);
        p.animate([{ opacity: 0.9, transform: 'translate(0, -10px) scale(.6)' }, { opacity: 0, transform: 'translate(-20px, -70px) scale(1.4)' }], { duration: 1100 }).onfinish = () => p.remove();
      }, 380);
      const runs = cars.map((el, k) => {
        const from = -k * GAP;
        const to = way.length - k * GAP;
        const n = Math.ceil((to - from) / 0.06);
        const frames = Array.from({ length: n + 1 }, (_, i) => { const p = board.px(way.at(from + ((to - from) * i) / n)); return { translate: `${p.x}px ${p.y}px` }; });
        const a = el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
        return a.finished.then(() => put(el, to)).catch(() => {});
      });
      await Promise.all(runs);
      clearInterval(chug);
      clearInterval(puffs);
      trainSfx.brake();
    },
    /** The riders hop off the wagons, one after the other. */
    async unload() {
      for (const r of board.el.querySelectorAll('.tn-rider')) {
        r.animate([{ translate: '0 0' }, { translate: `${size * 0.2}px -${size * 0.8}px`, offset: 0.4 }, { translate: `${size * 0.5}px -${size * 0.2}px`, opacity: 1, offset: 0.8 },
          { translate: `${size * 0.6}px -${size * 0.2}px`, opacity: 0 }], { duration: 900, fill: 'forwards', easing: 'ease-out' });
        trainSfx.hop();
        sparkle(r, 5);
        await sleep(280);
      }
    },
  };
}
