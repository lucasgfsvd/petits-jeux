// The fox dances: the fox of the jump game (drawn in code,
// mechanics/jump/draw-actors.js) steps into a spotlight and dances to a
// little tune — four hops turning left and right, a sway, a spin and a big
// jump — while music notes float up. Calm: a gentle sway on the spot.
import { useStyle } from '../style.js';
import { cheer } from '../celebrate-sounds.js';
import { fox } from '../../mechanics/jump/draw-actors.js';
import { layerOn, canvasIn, run, calm, rand } from './kit.js';

useStyle('cel-fox', `
.cel-fox { background: radial-gradient(ellipse at 50% 60%, rgba(255,249,196,.92) 0 30%, rgba(255,224,178,.8) 55%, rgba(121,85,72,.55) 100%); }
`);

const BEAT = 0.32; // seconds a step; 8 steps, then a bow
const SHOW_MS = 2850;

/** Where the fox is at t: offset, lift, turn, stretch and facing. */
function pose(t, T, quiet) {
  const p = { dx: 0, hop: 0, rot: 0, sx: 1, sy: 1, face: 1 };
  if (quiet) {
    p.rot = Math.sin(t * 2.6) * 0.08;
    p.hop = Math.abs(Math.sin(t * 2.6)) * 0.04 * T;
    return p;
  }
  const b = t / BEAT;
  const k = b % 1;
  if (b < 4) { // hop, hop, turning each time
    p.hop = Math.sin(k * Math.PI) * 0.32 * T;
    p.rot = (Math.floor(b) % 2 ? -1 : 1) * Math.sin(k * Math.PI) * 0.18;
    p.face = Math.floor(b) % 2 ? -1 : 1;
    if (k < 0.12 || k > 0.9) { p.sy = 0.86; p.sx = 1.08; } // squash on landing
  } else if (b < 6) { // sway side to side
    const s = Math.sin((b - 4) * Math.PI);
    p.dx = s * 0.4 * T;
    p.rot = -s * 0.32;
    p.face = Math.cos((b - 4) * Math.PI) >= 0 ? 1 : -1;
  } else if (b < 8) { // spin and a big jump
    const s = (b - 6) / 2;
    p.sx = Math.cos(s * Math.PI * 4);
    p.hop = Math.sin(s * Math.PI) * 0.6 * T;
  } else { // the bow
    p.rot = 0.25 * Math.sin(Math.min(1, (b - 8) * 1.5) * Math.PI / 2);
  }
  return p;
}

export function foxDance(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'fox');
  layer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }],
    { duration: SHOW_MS, fill: 'both' });
  const { g, w: W, h: H } = canvasIn(layer);
  const T = Math.min(W, H) * 0.42;
  const floor = H * 0.5 + T * 0.62;
  const notes = Array.from({ length: quiet ? 3 : 7 }, (_, i) => ({
    at: 0.15 + i * (quiet ? 0.7 : 0.33), side: i % 2 ? 1 : -1, e: i % 3 ? '🎵' : '🎶', drift: rand(0.6, 1.2),
  }));
  cheer.dance(BEAT);
  return run(layer, SHOW_MS, (t) => {
    g.clearRect(0, 0, W, H);
    const p = pose(t, T, quiet);
    // the spot on the floor (it shrinks while the fox is up)
    const lift = p.hop / T;
    g.fillStyle = 'rgba(93, 64, 55, .22)';
    g.beginPath(); g.ellipse(W / 2 + p.dx, floor + T * 0.02, T * (0.6 - lift * 0.4), T * 0.1, 0, 0, 7); g.fill();
    g.save();
    g.translate(W / 2 + p.dx, floor - p.hop);
    g.rotate(p.rot);
    g.scale(p.sx, p.sy);
    fox(g, 0.1 * T * p.face, 0, T, { on: true, state: 'play', walk: t * 1.6, face: p.face }, t);
    g.restore();
    // music notes float up from beside the fox
    g.font = `${Math.round(T * 0.22)}px system-ui, "Apple Color Emoji", sans-serif`;
    g.textAlign = 'center';
    for (const n of notes) {
      const a = t - n.at;
      if (a < 0 || a > 1.3) continue;
      g.globalAlpha = Math.min(1, a * 4) * (1 - a / 1.3);
      g.fillStyle = n.side > 0 ? '#8e24aa' : '#d81b60'; // where notes are not colour emoji
      const x = W / 2 + n.side * T * (0.75 + a * 0.3 * n.drift) + Math.sin(a * 6) * T * 0.06;
      g.fillText(n.e, x, floor - T * 0.9 - a * T * 0.7);
    }
    g.globalAlpha = 1;
  });
}
