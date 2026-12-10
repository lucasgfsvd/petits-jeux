// Draws what moves: stars, friendly creatures, surprises popping out of the
// boxes, the little cloud, and the hero (a fox drawn with plain shapes).
// Emoji and stars are drawn once into small canvases and then only copied.
import { drawFoxHat } from './fox-hat.js';
const sprites = new Map();

function sprite(key, px, paint) {
  const k = `${key}|${px}`;
  let c = sprites.get(k);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = px;
    paint(c.getContext('2d'), px);
    sprites.set(k, c);
  }
  return c;
}

const emoji = (e, px) => sprite(e, px, (g, s) => {
  g.font = `${Math.round(s * 0.8)}px system-ui, "Apple Color Emoji", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(e, s / 2, s * 0.56);
});

const starSprite = (px) => sprite('*star', px, (g, s) => {
  g.fillStyle = '#ffd54f'; g.strokeStyle = '#f9a825'; g.lineWidth = s * 0.06;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 ? 0.22 : 0.46) * s;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r);
  }
  g.closePath(); g.fill(); g.stroke();
});

const sx = (v, x) => (x - v.cam) * v.T;
const sy = (v, y) => v.H - y * v.T;
const onScreen = (v, x) => x > v.cam - 2 && x < v.cam + v.W / v.T + 2;

export function drawActors(g, v, L, hero, t) {
  const T = v.T;
  const px = Math.round(T);
  const st = starSprite(Math.round(T * 0.8));
  for (const s of L.stars) {
    if (s.got || !onScreen(v, s.x)) continue;
    const w = T * 0.8 * (0.85 + 0.15 * Math.abs(Math.sin(t * 3 + s.x)));
    g.drawImage(st, sx(v, s.x) - w / 2, sy(v, s.y) - w / 2, w, w);
  }
  for (const f of L.foes) {
    if (f.state === 'gone' || !onScreen(v, f.x)) continue;
    const img = emoji(L.theme.foe, px);
    const X = sx(v, f.x + f.w / 2);
    const Y = sy(v, f.y) - T * 0.5 + (f.state === 'walk' ? Math.abs(Math.sin(f.t * 6)) * -T * 0.06 : 0);
    g.save();
    g.translate(X, Y);
    if (f.state === 'flee') g.rotate(f.t * 6 * Math.sign(f.vx));
    g.scale(f.dir > 0 ? -1 : 1, 1); // emoji look left; turn them the way they walk
    g.drawImage(img, -T / 2, -T / 2, T, T);
    g.restore();
  }
  for (const p of L.pops) {
    const rise = Math.min(1, p.t / 0.35);
    const size = T * 1.3 * (p.t > 1.8 ? (2.2 - p.t) / 0.4 : 1);
    g.drawImage(emoji(p.item.e, Math.round(T * 1.3)), sx(v, p.x) - size / 2, sy(v, p.y + rise * 1.3) - size / 2, size, size);
  }
  if (hero.state === 'rescue') cloud(g, sx(v, hero.x + hero.w / 2), sy(v, hero.y), T);
  if (hero.invuln > 0 && Math.floor(t * 12) % 2) g.globalAlpha = 0.5;
  fox(g, sx(v, hero.x + hero.w / 2), sy(v, hero.y), T, hero, t);
  g.globalAlpha = 1;
}

function cloud(g, X, Y, T) {
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(X, Y + T * 0.18, T * 0.8, T * 0.26, 0, 0, 7);
  g.ellipse(X - T * 0.3, Y + T * 0.02, T * 0.3, T * 0.24, 0, 0, 7);
  g.ellipse(X + T * 0.25, Y, T * 0.34, T * 0.28, 0, 0, 7);
  g.fill();
}

// The hero: a small orange fox with a white-tipped tail and a blue scarf
// (also the dancer of a star celebration, core/celebrations/fox-dance.js,
// and it wears the hat won in the album, jump/fox-hat.js).
export function fox(g, X, Y, T, hr, t) {
  const air = !hr.on && hr.state === 'play';
  const step = air ? 0.6 : Math.sin(hr.walk * 4.2);
  const hop = hr.state === 'goal' ? Math.abs(Math.sin(t * 6)) * T * 0.35 : 0;
  g.save();
  g.translate(X, Y - hop);
  g.scale(hr.face * T, T);
  g.lineCap = 'round';
  // legs
  g.strokeStyle = '#5d3a1a'; g.lineWidth = 0.1;
  g.beginPath();
  g.moveTo(-0.15, -0.3); g.lineTo(-0.15 - step * 0.14, -0.03);
  g.moveTo(0.15, -0.3); g.lineTo(0.15 + step * 0.14, -0.03);
  g.stroke();
  // tail
  g.fillStyle = '#f57c00';
  g.beginPath(); g.ellipse(-0.42, -0.45 - step * 0.03, 0.26, 0.13, -0.7, 0, 7); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(-0.6, -0.62 - step * 0.03, 0.09, 0.07, -0.7, 0, 7); g.fill();
  // body + belly
  g.fillStyle = '#fb8c00';
  g.beginPath(); g.ellipse(0, -0.42, 0.3, 0.2, 0, 0, 7); g.fill();
  g.fillStyle = '#fff3e0';
  g.beginPath(); g.ellipse(0.1, -0.38, 0.14, 0.1, 0, 0, 7); g.fill();
  // scarf
  g.fillStyle = '#1e88e5';
  g.fillRect(0.02, -0.6, 0.26, 0.08);
  // head
  g.fillStyle = '#fb8c00';
  g.beginPath(); g.arc(0.2, -0.75, 0.2, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0.06, -0.86); g.lineTo(0.08, -1.08); g.lineTo(0.2, -0.92); g.fill();
  g.beginPath(); g.moveTo(0.22, -0.92); g.lineTo(0.34, -1.08); g.lineTo(0.37, -0.85); g.fill();
  g.fillStyle = '#fff3e0';
  g.beginPath(); g.ellipse(0.32, -0.7, 0.1, 0.07, 0, 0, 7); g.fill();
  g.fillStyle = '#3e2723';
  g.beginPath(); g.arc(0.42, -0.72, 0.035, 0, 7); g.fill();
  g.beginPath(); g.arc(0.24, -0.8, 0.035, 0, 7); g.fill();
  drawFoxHat(g, hr.hat); // hr.hat: a given hat (album pictures), else the newest won
  g.restore();
}
