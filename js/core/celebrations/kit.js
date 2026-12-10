// What every celebration shares: a layer over the game screen that never
// takes a touch, a calm switch (prefers-reduced-motion), and a run that ends
// on time whatever happens: the layer and all it holds are removed, its
// animations cancelled and its frame loop stopped, so nothing leaks into the
// gift that follows or the next game.
import { h } from '../ui.js';
import { useStyle } from '../style.js';

useStyle('celebrate-kit', `
.cel { position: fixed; inset: 0; z-index: 6000; pointer-events: none; overflow: hidden; }
.cel * { pointer-events: none; }
.cel canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
`);

/** True when the iPad asks for less motion: celebrations play a calmer version. */
export function calm() {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

/** A fresh layer over the screen; `name` becomes the class cel-<name>. */
export function layerOn(screen, name) {
  const el = h('div', { class: `cel cel-${name}`, 'aria-hidden': 'true' });
  (screen?.isConnected ? screen : document.body).append(el);
  return el;
}

/** A canvas filling the layer, sharp on retina but at most 2x. */
export function canvasIn(layer) {
  const c = h('canvas');
  layer.append(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = layer.clientWidth || window.innerWidth;
  const hh = layer.clientHeight || window.innerHeight;
  c.width = Math.round(w * dpr);
  c.height = Math.round(hh * dpr);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  return { c, g, w, h: hh };
}

/**
 * Run a celebration for `ms`: `tick(t)` (seconds since start) is called each
 * frame while the layer is on the page. Resolves after `ms` in any case
 * (a closed game too), once the layer is gone.
 */
export function run(layer, ms, tick) {
  const t0 = performance.now();
  let raf = 0;
  if (tick) {
    const frame = (now) => {
      if (!layer.isConnected) return;
      tick(Math.max(0, now - t0) / 1000);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      cancelAnimationFrame(raf);
      try { layer.getAnimations({ subtree: true }).forEach((a) => a.cancel()); } catch { /* old Safari */ }
      layer.remove();
      resolve();
    }, ms);
  });
}

export const rand = (a, b) => a + Math.random() * (b - a);
export const COLORS = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043', '#ec407a', '#26c6da'];
