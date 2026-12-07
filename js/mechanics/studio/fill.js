// The paint pot: fill the zone under the finger with the ink. The zone is
// found on what the child sees (scene + drawing + colouring-page lines), so
// the lines of a colouring page and closed drawn shapes stop the paint.
// The result is an action { type: 'fill', img, x, y, w, h } (CSS px) that
// the surface draws and can undo like a stroke.

const TOLERANCE = 96; // summed RGBA difference still counted as "the same colour"
const GROW = 2; // px the zone grows, so paint slides under anti-aliased edges

function rgbOf(css) {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const g = c.getContext('2d');
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  return [...g.getImageData(0, 0, 1, 1).data];
}

// hsl(h 90% 55%) as [r, g, b]
function rainbowRgb(h) {
  const l = 0.55, a = 0.9 * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}

/** Pixels of the same colour as (sx, sy), connected to it. */
function region(data, W, H, sx, sy) {
  const mask = new Uint8Array(W * H);
  const at = (sy * W + sx) * 4;
  const seed = [data[at], data[at + 1], data[at + 2], data[at + 3]];
  const same = (i) => {
    const k = i * 4;
    return Math.abs(data[k] - seed[0]) + Math.abs(data[k + 1] - seed[1])
      + Math.abs(data[k + 2] - seed[2]) + Math.abs(data[k + 3] - seed[3]) <= TOLERANCE;
  };
  const stack = [sy * W + sx];
  let count = 0;
  while (stack.length) {
    const i = stack.pop();
    if (mask[i] || !same(i)) continue;
    const y = (i / W) | 0;
    let l = i;
    let r = i;
    while (l > y * W && !mask[l - 1] && same(l - 1)) l--;
    while (r < y * W + W - 1 && !mask[r + 1] && same(r + 1)) r++;
    for (let j = l; j <= r; j++) {
      mask[j] = 1;
      count++;
      if (y > 0 && !mask[j - W]) stack.push(j - W);
      if (y < H - 1 && !mask[j + W]) stack.push(j + W);
    }
  }
  return count ? mask : null;
}

function grow(mask, W, H, n) {
  let m = mask;
  for (let s = 0; s < n; s++) {
    const out = m.slice();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (m[i]) continue;
        if ((x > 0 && m[i - 1]) || (x < W - 1 && m[i + 1]) || (y > 0 && m[i - W]) || (y < H - 1 && m[i + W])) out[i] = 1;
      }
    }
    m = out;
  }
  return m;
}

/**
 * paper: the surface; backdrop: studio/backdrop.js; (x, y): CSS px.
 * ink: { hex } or the rainbow; hue: start hue for the rainbow.
 */
export function floodFill(paper, backdrop, x, y, ink, hue = 0) {
  const W = paper.canvas.width;
  const H = paper.canvas.height;
  if (!W || !H) return null;
  const dpr = W / paper.canvas.getBoundingClientRect().width;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const g = off.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, H);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  backdrop.drawUnder(g, W / dpr, H / dpr);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(paper.canvas, 0, 0);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  backdrop.drawLines(g, W / dpr, H / dpr);
  const sx = Math.min(W - 1, Math.max(0, Math.round(x * dpr)));
  const sy = Math.min(H - 1, Math.max(0, Math.round(y * dpr)));
  const found = region(g.getImageData(0, 0, W, H).data, W, H, sx, sy);
  if (!found) return null;

  // the zone's box, so the kept image stays small
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < found.length; i++) {
    if (!found[i]) continue;
    const px = i % W;
    const py = (i / W) | 0;
    if (px < x0) x0 = px; if (px > x1) x1 = px;
    if (py < y0) y0 = py; if (py > y1) y1 = py;
  }
  x0 = Math.max(0, x0 - GROW); y0 = Math.max(0, y0 - GROW);
  x1 = Math.min(W - 1, x1 + GROW); y1 = Math.min(H - 1, y1 + GROW);
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  const local = new Uint8Array(bw * bh);
  for (let py = 0; py < bh; py++) for (let px = 0; px < bw; px++) local[py * bw + px] = found[(py + y0) * W + px + x0];
  const mask = grow(local, bw, bh, Math.round(GROW * dpr));

  const img = document.createElement('canvas');
  img.width = bw;
  img.height = bh;
  const ig = img.getContext('2d');
  const out = ig.createImageData(bw, bh);
  const solid = ink.hex === 'rainbow' ? null : rgbOf(ink.hex);
  const cols = solid ? null : Array.from({ length: bw }, (_, px) => rainbowRgb((hue + (px / bw) * 300) % 360));
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const c = solid || cols[i % bw];
    out.data.set([c[0], c[1], c[2], 255], i * 4);
  }
  ig.putImageData(out, 0, 0);
  return { type: 'fill', img, x: x0 / dpr, y: y0 / dpr, w: bw / dpr, h: bh / dpr };
}
