// The fox's hat: the newest hat won in the sticker album (a full page,
// js/album/prizes.js) sits between its ears. Drawn with plain shapes in the
// fox's own units (draw-actors.js: head centre 0.2, -0.75, radius 0.2; x
// points the way the fox looks).
import { wonPrizeIds, wonPrizes } from '../../album/prizes.js';

let seen = null;
let worn = null;

/** The hat the fox wears now ('crown', 'party'…) or null. */
export function foxHat() {
  const ids = wonPrizeIds();
  if (ids !== seen) { seen = ids; worn = wonPrizes('hat').at(-1)?.hat || null; }
  return worn;
}

const path = (g, pts, fill, stroke) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 0.025; g.stroke(); }
};
const dot = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

const HATS = {
  crown(g) {
    path(g, [[0.02, -0.9], [0.02, -1.14], [0.1, -1.03], [0.2, -1.2], [0.3, -1.03], [0.38, -1.14], [0.38, -0.9]], '#ffca28', '#f9a825');
    dot(g, 0.2, -0.97, 0.035, '#e53935'); dot(g, 0.09, -0.96, 0.025, '#1e88e5'); dot(g, 0.31, -0.96, 0.025, '#43a047');
  },
  party(g) {
    path(g, [[0.04, -0.9], [0.2, -1.32], [0.36, -0.9]], '#ec407a');
    g.strokeStyle = '#fff59d'; g.lineWidth = 0.04;
    g.beginPath(); g.moveTo(0.09, -1.02); g.lineTo(0.31, -0.99); g.moveTo(0.14, -1.15); g.lineTo(0.26, -1.13); g.stroke();
    dot(g, 0.2, -1.33, 0.05, '#fff59d');
  },
  top(g) {
    path(g, [[0.08, -0.93], [0.08, -1.26], [0.32, -1.26], [0.32, -0.93]], '#263238');
    g.fillStyle = '#e53935'; g.fillRect(0.08, -1.0, 0.24, 0.05);
    g.fillStyle = '#263238'; g.beginPath(); g.ellipse(0.2, -0.92, 0.22, 0.04, 0, 0, 7); g.fill();
  },
  flowers(g) {
    g.strokeStyle = '#66bb6a'; g.lineWidth = 0.03;
    g.beginPath(); g.ellipse(0.2, -0.93, 0.19, 0.05, 0, Math.PI, 0); g.stroke();
    [[0.03, '#f06292'], [0.11, '#fff176'], [0.2, '#ba68c8'], [0.29, '#ffffff'], [0.37, '#f06292']].forEach(([x, c], i) => {
      const y = -0.93 - Math.sin((x / 0.4) * Math.PI) * 0.05 - (i % 2) * 0.01;
      for (let k = 0; k < 5; k++) dot(g, x + Math.cos(k * 1.26) * 0.03, y + Math.sin(k * 1.26) * 0.03, 0.025, c);
      dot(g, x, y, 0.018, '#ffb300');
    });
  },
  wizard(g) {
    path(g, [[0.03, -0.92], [0.18, -1.2], [0.05, -1.42], [0.3, -1.2], [0.37, -0.92]], '#5e35b1');
    g.fillStyle = '#5e35b1'; g.beginPath(); g.ellipse(0.2, -0.92, 0.22, 0.045, 0, 0, 7); g.fill();
    path(g, [[0.2, -1.13], [0.22, -1.08], [0.27, -1.08], [0.23, -1.05], [0.25, -1.0], [0.2, -1.03], [0.15, -1.0], [0.17, -1.05], [0.13, -1.08], [0.18, -1.08]], '#ffd54f');
  },
  cap(g) {
    g.fillStyle = '#1e88e5'; g.beginPath(); g.ellipse(0.2, -0.92, 0.18, 0.15, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(0.4, -0.92, 0.17, 0.04, 0, 0, 7); g.fill();
    dot(g, 0.2, -1.06, 0.025, '#e53935');
  },
};

/** Draw a hat on the fox (g already in fox units). */
export function drawFoxHat(g, kind = foxHat()) {
  if (HATS[kind]) HATS[kind](g);
}
