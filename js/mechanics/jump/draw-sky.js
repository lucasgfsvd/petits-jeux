// The backdrop behind the fox: the sky gradient, its light (sun, moon,
// ringed planet, low dusk sun, rays under the sea), what drifts in it (stars,
// bubbles, leaves) and two parallax layers whose far one takes the theme's
// shape (themes.js). Few calls per frame: one path per colour, no text.
// view = { W, H, T, cam } (cam in tiles); L.twinkles = 40 fixed seeds.
let skyCache = null;

export function drawSky(g, v, L, t) {
  const th = L.theme;
  if (!skyCache || skyCache.H !== v.H || skyCache.th !== th) {
    const gr = g.createLinearGradient(0, 0, 0, v.H);
    gr.addColorStop(0, th.sky[0]);
    gr.addColorStop(1, th.sky[1]);
    skyCache = { H: v.H, th, gr };
  }
  g.fillStyle = skyCache.gr;
  g.fillRect(0, 0, v.W, v.H);
  if (th.air === 'stars') stars(g, v, L, t);
  light(g, v, th, t);
  layer(g, v, th.back, 0.2, th.far, 0.42, 7);
  layer(g, v, null, 0.5, th.near, 0.3, 4.5);
  if (th.air === 'bubbles') bubbles(g, v, L, t);
  else if (th.air === 'leaves') leaves(g, v, L, t);
}

function disc(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}

function light(g, v, th, t) {
  const { W, H, T } = v;
  if (th.light === 'sun') disc(g, W * 0.82, H * 0.14, T * 0.8, '#fffbe0');
  else if (th.light === 'moon') {
    disc(g, W * 0.8, H * 0.15, T * 0.9, '#fff8d6');
    disc(g, W * 0.8 + T * 0.4, H * 0.15 - T * 0.2, T * 0.8, th.sky[0]);
  } else if (th.light === 'dusk') {
    disc(g, W * 0.7, H * 0.5, T * 1.7, '#ffd59a');
    disc(g, W * 0.7, H * 0.5, T * 1.3, '#ffb74d');
  } else if (th.light === 'planet') {
    const X = W * 0.78;
    const Y = H * 0.18;
    disc(g, X, Y, T * 0.85, '#f48fb1');
    g.strokeStyle = '#ffe082'; g.lineWidth = T * 0.14;
    g.beginPath(); g.ellipse(X, Y, T * 1.5, T * 0.38, -0.3, 0, 7); g.stroke();
    disc(g, W * 0.12, H * 0.3, T * 0.3, '#b3e5fc');
  } else if (th.light === 'rays') {
    // light falling through the water, slowly swaying
    g.fillStyle = 'rgba(255,255,255,.13)';
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const x = W * (0.12 + i * 0.27) + Math.sin(t * 0.4 + i * 2) * T * 0.6 - ((v.cam * T * 0.05) % (W * 0.27));
      g.moveTo(x, 0); g.lineTo(x + T * 0.9, 0); g.lineTo(x + T * 2.6, H * 0.7); g.lineTo(x + T * 1.2, H * 0.7);
    }
    g.fill();
  }
}

function stars(g, v, L, t) {
  g.fillStyle = '#fff8d6';
  for (const s of L.twinkles) {
    g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s.x * 40);
    g.fillRect(((s.x * v.W * 1.5 - v.cam * v.T * 0.05) % v.W + v.W) % v.W, s.y * v.H, s.r, s.r);
  }
  g.globalAlpha = 1;
}

const wrapX = (v, x) => ((x % (v.W + 40)) + v.W + 40) % (v.W + 40) - 20;

// Bubbles rising from the sea floor, each at its own speed.
function bubbles(g, v, L, t) {
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2;
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const s = L.twinkles[i];
    const y = (1 - (((s.y * 2 + t * 0.05 * (1 + s.r)) % 1) + 1) % 1) * v.H;
    const x = wrapX(v, s.x * v.W * 1.4 - v.cam * v.T * 0.35 + Math.sin(t * 2 + i) * 6);
    const r = v.T * (0.08 + s.r * 0.04);
    g.moveTo(x + r, y); g.arc(x, y, r, 0, 7);
  }
  g.fill(); g.stroke();
}

// Leaves twirling down, orange and red.
function leaves(g, v, L, t) {
  for (const [k, color] of [[0, '#e65100'], [1, '#c62828']]) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = k; i < 20; i += 2) {
      const s = L.twinkles[i];
      const y = ((((s.y * 2 + t * 0.045 * (1 + s.r * 0.3)) % 1) + 1) % 1) * v.H;
      const x = wrapX(v, s.x * v.W * 1.4 - v.cam * v.T * 0.6 + Math.sin(t * 1.3 + i) * v.T * 0.5);
      const a = Math.sin(t * 2 + i) * 0.9;
      g.moveTo(x, y); g.ellipse(x, y, v.T * 0.17, v.T * 0.08, a, 0, 7);
    }
    g.fill();
  }
}

const HOUSES = [[0, 1.6, 1.25], [1.8, 2.2, 0.85], [4.2, 1.3, 1.05]]; // x, width (tiles), height factor

// Hills (or sea, peaks, castle towers, mesas, houses) that slide slower than the ground.
function layer(g, v, shape, speed, color, height, every) {
  const T = v.T;
  const off = v.cam * speed;
  g.fillStyle = color;
  if (shape === 'sea') { g.fillRect(0, v.H * 0.55, v.W, v.H); return; }
  g.beginPath();
  const first = Math.floor(off / every) - 1;
  const lit = [];
  for (let i = first; i < first + v.W / (every * T) + 3; i++) {
    const x = (i * every - off) * T;
    const hh = v.H * height * (0.75 + 0.25 * Math.sin(i * 1.7));
    if (shape === 'towers') {
      g.rect(x, v.H - hh, T * 1.6, hh);
      g.rect(x + T * 1.8, v.H - hh * 0.7, T * 2.6, hh);
      g.moveTo(x - T * 0.2, v.H - hh); g.lineTo(x + T * 0.8, v.H - hh - T * 1.2); g.lineTo(x + T * 1.8, v.H - hh);
    } else if (shape === 'peaks') {
      g.moveTo(x - every * T * 0.6, v.H); g.lineTo(x, v.H - hh * 1.2); g.lineTo(x + every * T * 0.6, v.H);
    } else if (shape === 'mesas') {
      g.moveTo(x - T * 2.4, v.H); g.lineTo(x - T * 1.5, v.H - hh); g.lineTo(x + T * 1.5, v.H - hh); g.lineTo(x + T * 2.4, v.H);
    } else if (shape === 'city') {
      HOUSES.forEach(([dx, w, k], b) => {
        const top = v.H - hh * k;
        g.rect(x + dx * T, top, w * T, hh * k);
        for (let r = 0; r < 3; r++) if ((i + r + b) % 3 !== 1) lit.push(x + (dx + w * 0.3) * T, top + T * (0.5 + r * 0.9));
      });
    } else g.ellipse(x, v.H, every * T * 0.75, hh, 0, Math.PI, 0);
  }
  g.fill();
  if (!lit.length) return;
  g.fillStyle = '#ffe082';
  g.beginPath();
  for (let k = 0; k < lit.length; k += 2) g.rect(lit[k], lit[k + 1], T * 0.36, T * 0.36);
  g.fill();
}
