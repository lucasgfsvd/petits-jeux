// Cheap drawing pieces: emoji rendered once into small canvases (drawImage
// is much cheaper than fillText every frame on an iPad), a top-down kart,
// the chequered start line and the turbo pad.
const cache = new Map();
const PX = 96;

/** An emoji as a square canvas (drawn once, then reused). */
export function sprite(e) {
  let c = cache.get(e);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = PX;
    const g = c.getContext('2d');
    g.font = `${PX * 0.8}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(e, PX / 2, PX * 0.54);
    cache.set(e, c);
  }
  return c;
}

/** Draw an emoji centred at (x, y), `size` world units wide, upright on screen. */
export function drawUpright(g, e, x, y, size, up) {
  g.save();
  g.translate(x, y);
  g.rotate(up);
  g.drawImage(sprite(e), -size / 2, -size / 2, size, size);
  g.restore();
}

const RAINBOW = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];

/**
 * A kart seen from above, pointing along angle a, its driver upright on screen.
 * k: { x, y, a, hex, e }, up: screen-upright rotation, t: time (for the rainbow trail).
 */
export function drawKart(g, k, up, t, rainbow = 0) {
  g.save();
  g.translate(k.x, k.y);
  g.rotate(k.a);
  if (rainbow > 0) {
    for (let i = 0; i < RAINBOW.length; i++) {
      g.fillStyle = RAINBOW[i];
      g.fillRect(-90 - ((t * 200 + i * 7) % 14), -15 + i * 5, 62, 5);
    }
  } else if (k.boost > 0) {
    g.fillStyle = '#ffca28';
    g.beginPath();
    g.moveTo(-26, -9); g.lineTo(-48 - Math.random() * 14, 0); g.lineTo(-26, 9);
    g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.beginPath(); g.ellipse(3, 4, 30, 21, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#263238'; // wheels
  for (const [wx, wy] of [[-17, -18], [-17, 12], [13, -17], [13, 11]]) g.fillRect(wx, wy, 14, 6);
  g.fillStyle = k.hex;
  g.beginPath(); g.roundRect(-24, -14, 50, 28, 10); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.roundRect(16, -10, 8, 20, 3); g.fill(); // bumper
  g.restore();
  drawUpright(g, k.e, k.x, k.y, 40, up);
}

/** The start / finish line across the road at (x, y), road direction a. */
export function drawStartLine(g, x, y, a, hw) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const sq = 12;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c * sq < hw * 2; c++) {
      g.fillStyle = (r + c) % 2 ? '#212121' : '#fafafa';
      g.fillRect(r * sq - sq, -hw + c * sq, sq, sq);
    }
  }
  g.restore();
}

/** A turbo pad: three bright chevrons pointing along the road. */
export function drawPad(g, x, y, a, t) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = '#ff6f00';
  g.beginPath(); g.roundRect(-36, -30, 72, 60, 12); g.fill();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = Math.floor(t * 6 - i) % 3 === 0 ? '#ffffff' : '#ffeb3b';
    const x0 = -24 + i * 18;
    g.beginPath();
    g.moveTo(x0, -20); g.lineTo(x0 + 14, 0); g.lineTo(x0, 20); g.lineTo(x0 + 7, 20); g.lineTo(x0 + 21, 0); g.lineTo(x0 + 7, -20);
    g.fill();
  }
  g.restore();
}
