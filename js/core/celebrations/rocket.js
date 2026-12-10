// A rocket: it rumbles on the launch pad at the bottom left, then takes off
// and curves across the sky to the top right, leaving a trail of flame and
// puffs of smoke. Drawn in code on one short-lived canvas. Calm: no shaking,
// a slower and smoother flight, a thinner trail.
import { useStyle } from '../style.js';
import { cheer } from '../celebrate-sounds.js';
import { layerOn, canvasIn, run, calm, rand } from './kit.js';

useStyle('cel-rocket', `
.cel-rocket { background: linear-gradient(rgba(144, 202, 249, .78), rgba(227, 242, 253, .55)); }
`);

const SHOW_MS = 2900;

function drawRocket(g, L, flick) {
  // flame
  g.fillStyle = '#ffca28';
  g.beginPath(); g.moveTo(-0.11 * L, 0.34 * L); g.lineTo(0, (0.62 + flick * 0.22) * L); g.lineTo(0.11 * L, 0.34 * L); g.fill();
  g.fillStyle = '#ff7043';
  g.beginPath(); g.moveTo(-0.06 * L, 0.34 * L); g.lineTo(0, (0.5 + flick * 0.12) * L); g.lineTo(0.06 * L, 0.34 * L); g.fill();
  // fins
  g.fillStyle = '#e53935';
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(s * 0.16 * L, 0.02 * L); g.lineTo(s * 0.34 * L, 0.38 * L); g.lineTo(s * 0.15 * L, 0.3 * L); g.fill();
  }
  // body
  g.fillStyle = '#eceff1';
  g.strokeStyle = '#78909c';
  g.lineWidth = 0.025 * L;
  g.beginPath();
  g.moveTo(0, -0.5 * L);
  g.quadraticCurveTo(0.24 * L, -0.25 * L, 0.17 * L, 0.32 * L);
  g.lineTo(-0.17 * L, 0.32 * L);
  g.quadraticCurveTo(-0.24 * L, -0.25 * L, 0, -0.5 * L);
  g.fill(); g.stroke();
  // nose
  g.fillStyle = '#e53935';
  g.beginPath(); g.moveTo(0, -0.5 * L); g.quadraticCurveTo(0.12 * L, -0.4 * L, 0.16 * L, -0.27 * L);
  g.lineTo(-0.16 * L, -0.27 * L); g.quadraticCurveTo(-0.12 * L, -0.4 * L, 0, -0.5 * L); g.fill();
  // window
  g.fillStyle = '#4fc3f7';
  g.beginPath(); g.arc(0, -0.07 * L, 0.085 * L, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.beginPath(); g.arc(-0.03 * L, -0.1 * L, 0.025 * L, 0, 7); g.fill();
}

/** A point of the flight path (a curve from bottom left to past the top right). */
function along(k, W, H) {
  const p0 = [W * 0.16, H * 0.8];
  const p1 = [W * 0.22, H * 0.12];
  const p2 = [W * 1.25, H * -0.1];
  const u = 1 - k;
  const x = u * u * p0[0] + 2 * u * k * p1[0] + k * k * p2[0];
  const y = u * u * p0[1] + 2 * u * k * p1[1] + k * k * p2[1];
  const dx = 2 * u * (p1[0] - p0[0]) + 2 * k * (p2[0] - p1[0]);
  const dy = 2 * u * (p1[1] - p0[1]) + 2 * k * (p2[1] - p1[1]);
  return { x, y, ang: Math.atan2(dy, dx) + Math.PI / 2 };
}

export function rocket(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'rocket');
  layer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
    { duration: SHOW_MS, fill: 'both' });
  const { g, w: W, h: H } = canvasIn(layer);
  const L = Math.min(W, H) * 0.24;
  const wait = quiet ? 0.3 : 0.45;
  const fly = quiet ? 2.1 : 1.75;
  const puffs = [];
  let last = null; // where the tail was at the last frame
  cheer.rocket(fly, quiet);
  return run(layer, SHOW_MS, (t) => {
    g.clearRect(0, 0, W, H);
    const k = Math.min(1, Math.max(0, (t - wait) / fly));
    const at = along(quiet ? k * k * (3 - 2 * k) * 0.95 + k * 0.05 : k ** 1.7, W, H);
    const tail = { x: at.x - Math.sin(at.ang) * L * 0.42, y: at.y + Math.cos(at.ang) * L * 0.42 };
    // puffs of smoke from the tail all along the way since the last frame
    // (as dense at 20 frames a second as at 60), once the engines are on
    if (t > wait * 0.5 && k < 1) {
      const from = last || tail;
      const gap = L * (quiet ? 0.18 : 0.1);
      const n = Math.min(10, Math.max(1, Math.floor(Math.hypot(tail.x - from.x, tail.y - from.y) / gap)));
      for (let i = 1; i <= n; i++) {
        const f = i / n;
        puffs.push({ x: from.x + (tail.x - from.x) * f + rand(-5, 5), y: from.y + (tail.y - from.y) * f + rand(-5, 5),
          born: t - (1 - f) * 0.03, r: rand(0.07, 0.12) * L });
      }
      last = tail;
    }
    for (const p of puffs) {
      const a = t - p.born;
      if (a > 1.6) continue;
      const hot = a < 0.12;
      g.globalAlpha = Math.max(0, 0.75 * (1 - a / 1.6));
      g.fillStyle = hot ? '#ffb74d' : '#ffffff';
      g.beginPath(); g.arc(p.x, p.y + a * 14, p.r * (1 + a * (quiet ? 1.5 : 2.6)), 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (k >= 1) return;
    const shake = !quiet && t < wait ? rand(-1, 1) * L * 0.02 : 0;
    g.save();
    g.translate(at.x + shake, at.y);
    g.rotate(at.ang);
    drawRocket(g, L, t < wait * 0.5 ? 0 : 0.5 + 0.5 * Math.sin(t * 60));
    g.restore();
  });
}
