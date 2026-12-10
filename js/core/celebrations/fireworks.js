// Fireworks: the screen dims to a night sky, shells whistle up and burst
// into rings of coloured sparks that fall and fade. One short-lived canvas,
// a few hundred dots at most. Calm: three soft bursts that open slowly in
// place, no shells, no flash.
import { useStyle } from '../style.js';
import { cheer } from '../celebrate-sounds.js';
import { layerOn, canvasIn, run, calm, rand } from './kit.js';

useStyle('cel-fireworks', `
.cel-fireworks { background: radial-gradient(ellipse at 50% 30%, rgba(26, 35, 96, .9), rgba(8, 10, 40, .94)); }
`);

const SHOW_MS = 2900;
const GLOW = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ffab40', '#ff80ab'];

function shells(W, H, quiet) {
  const times = quiet ? [0.1, 0.7, 1.3] : [0.05, 0.35, 0.65, 0.95, 1.25, 1.5];
  return times.map((at, i) => ({
    at,
    x: W * (quiet ? 0.25 + i * 0.25 : 0.14 + ((i * 0.37) % 1) * 0.72), // spread over the sky
    y: H * rand(0.18, 0.42),
    color: GLOW[(i * 3) % GLOW.length],
    climb: quiet ? 0 : 0.5,
    sparks: null,
  }));
}

function burst(s, quiet) {
  const n = quiet ? 26 : 44;
  const speed = quiet ? 120 : rand(220, 300);
  s.sparks = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    const v = speed * rand(0.75, 1);
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, twin: Math.random() < 0.3 };
  });
}

export function fireworks(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'fireworks');
  layer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
    { duration: SHOW_MS, fill: 'both' });
  const { g, w: W, h: H } = canvasIn(layer);
  const list = shells(W, H, quiet);
  for (const s of list) {
    if (!quiet) cheer.whistle(s.at);
    cheer.boom(s.at + s.climb, quiet);
  }
  const life = quiet ? 1.4 : 1.15;
  return run(layer, SHOW_MS, (t) => {
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    for (const s of list) {
      const dt = t - s.at;
      if (dt < 0) continue;
      if (dt < s.climb) {
        // the shell going up, with a short tail
        const k = dt / s.climb;
        const y = H + (s.y - H) * (1 - (1 - k) * (1 - k));
        g.strokeStyle = 'rgba(255, 236, 179, .9)';
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(s.x, y); g.lineTo(s.x, y + 36); g.stroke();
        continue;
      }
      if (!s.sparks) burst(s, quiet);
      const b = dt - s.climb;
      if (b > life) continue;
      const fade = 1 - b / life;
      const grow = quiet ? 1 - Math.exp(-b * 2.2) : 1 - Math.exp(-b * 3.2);
      const fall = (quiet ? 30 : 90) * b * b;
      if (b < 0.12 && !quiet) {
        // the flash at the heart of the burst
        g.fillStyle = `rgba(255,255,255,${0.8 * (1 - b / 0.12)})`;
        g.beginPath(); g.arc(s.x, s.y, 40, 0, 7); g.fill();
      }
      g.strokeStyle = s.color;
      g.fillStyle = '#ffffff';
      g.lineCap = 'round';
      for (const p of s.sparks) {
        if (p.twin && b > 0.5 && Math.floor(t * 18) % 2) continue; // some sparks twinkle
        const x = s.x + p.vx * grow;
        const y = s.y + p.vy * grow + fall;
        const back = Math.max(0, grow - (quiet ? 0.12 : 0.2));
        // a streak from where the spark was a moment ago, with a white-hot head
        g.globalAlpha = fade;
        g.lineWidth = quiet ? 4 : 5;
        g.beginPath(); g.moveTo(s.x + p.vx * back, s.y + p.vy * back + fall * 0.85); g.lineTo(x, y); g.stroke();
        g.globalAlpha = fade * 0.25;
        g.lineWidth = 14;
        g.beginPath(); g.moveTo(x - p.vx * 0.02, y - p.vy * 0.02); g.lineTo(x, y); g.stroke();
        g.globalAlpha = fade * 0.9;
        g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'source-over';
  });
}
