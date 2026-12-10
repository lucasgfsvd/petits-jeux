// Writing: trace a big grey letter or number with a finger.
// Solved when most of the glyph is covered without scribbling everywhere.
// opts: pool (letters or numbers), kind ('letter' | 'number')
import { h, freshTarget } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { lang, word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { toyPhrase } from '../data/phrases-toys.js';

useStyle('trace', `
.tr-box { position: relative; background: #fff; border-radius: 28px; box-shadow: var(--shadow); }
.tr-box canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.tr-box canvas.ink { touch-action: none; }
.tr-redo { font-size: 44px; width: 76px; height: 76px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); }
`);

const NEED_COVER = 0.65; // share of glyph samples under ink
const MAX_OUTSIDE = 2.2; // ink outside the glyph, relative to the glyph's size
const STEP = 6; // sampling grid, in device pixels

function font(px) {
  return lang() === 'ja'
    ? `800 ${px}px "Hiragino Maru Gothic ProN", "Hiragino Sans", sans-serif`
    : `800 ${px}px ui-rounded, "Arial Rounded MT Bold", "Helvetica Neue", sans-serif`;
}

/** Draw ch centred in a size×size canvas context. */
function drawGlyph(g, ch, size, color) {
  g.font = font(size * 0.78);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const m = g.measureText(ch);
  const y = size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.fillStyle = color;
  g.fillText(ch, size / 2, y);
}

export function round(ctx) {
  const o = ctx.opts;
  const item = freshTarget(ctx, ctx.pool());
  const ch = o.kind === 'number' ? String(item.n) : item.ch;
  const r = ctx.stage.getBoundingClientRect();
  const css = Math.floor(Math.min(r.width - 40, r.height - 140, 560));
  const dpr = window.devicePixelRatio || 1;
  const px = Math.round(css * dpr);

  const guide = h('canvas', { width: px, height: px });
  const ink = h('canvas', { class: 'ink', width: px, height: px, 'data-tap': '' });
  const box = h('div', { class: 'tr-box', style: { width: `${css}px`, height: `${css}px` } }, guide, ink);
  const redo = h('button', { class: 'tr-redo', 'aria-label': 'again' }, '↺');
  ctx.stage.append(box, redo);

  const gg = guide.getContext('2d');
  drawGlyph(gg, ch, px, '#e3dccf');
  const gi = ink.getContext('2d');

  // Glyph mask, sampled once.
  const mask = gg.getImageData(0, 0, px, px).data;
  const inGlyph = (x, y) => mask[(y * px + x) * 4 + 3] > 100;
  let glyphSamples = 0;
  for (let y = 0; y < px; y += STEP) for (let x = 0; x < px; x += STEP) if (inGlyph(x, y)) glyphSamples++;

  const spoken = o.kind === 'number' ? word(item) : phrase('letter', ch);
  const how = o.kind === 'number' ? toyPhrase('traceNumber') : phrase('trace');
  ctx.ask(() => `${spoken}. ${how}`, { picture: ch });
  // the showing hand runs down the glyph: in each band, the inked point nearest the last one
  ctx.how = () => {
    const r = box.getBoundingClientRect();
    const pts = [];
    let lx = px / 2;
    for (let k = 1; k <= 6; k++) {
      const y = Math.round((px * k) / 7);
      let best = null;
      for (let x = 0; x < px; x += STEP) if (inGlyph(x, y) && (best === null || Math.abs(x - lx) < Math.abs(best - lx))) best = x;
      if (best === null) continue;
      lx = best;
      pts.push({ x: r.left + (best / px) * r.width, y: r.top + (y / px) * r.height });
    }
    return pts.length > 1 ? { move: 'swipe', points: pts } : null;
  };

  return new Promise((resolve) => {
    let done = false;
    const pts = new Map();
    const at = (e) => {
      const b = ink.getBoundingClientRect();
      return { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr };
    };
    function line(a, b) {
      gi.strokeStyle = '#1e88e5';
      gi.lineWidth = px * 0.085;
      gi.lineCap = 'round';
      gi.lineJoin = 'round';
      gi.beginPath();
      gi.moveTo(a.x, a.y);
      gi.lineTo(b.x, b.y);
      gi.stroke();
    }
    async function check() {
      const d = gi.getImageData(0, 0, px, px).data;
      let covered = 0;
      let outside = 0;
      for (let y = 0; y < px; y += STEP) {
        for (let x = 0; x < px; x += STEP) {
          if (d[(y * px + x) * 4 + 3] < 100) continue;
          if (inGlyph(x, y)) covered++; else outside++;
        }
      }
      if (outside > glyphSamples * MAX_OUTSIDE) {
        // Scribbled everywhere: wipe and try again.
        gi.clearRect(0, 0, px, px);
        ctx.wrong(box);
        return;
      }
      if (covered / glyphSamples >= NEED_COVER) {
        done = true;
        gg.clearRect(0, 0, px, px);
        drawGlyph(gg, ch, px, '#66bb6a');
        gi.clearRect(0, 0, px, px);
        await ctx.say(spoken);
        await ctx.right(box);
        resolve();
      }
    }
    ink.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (done) return;
      ink.setPointerCapture?.(e.pointerId);
      const p = at(e);
      pts.set(e.pointerId, p);
      line(p, { x: p.x + 0.1, y: p.y });
    });
    ink.addEventListener('pointermove', (e) => {
      const last = pts.get(e.pointerId);
      if (!last || done) return;
      const p = at(e);
      line(last, p);
      pts.set(e.pointerId, p);
    });
    const up = (e) => {
      if (!pts.delete(e.pointerId) || done) return;
      sfx.tap();
      check();
    };
    ink.addEventListener('pointerup', up);
    ink.addEventListener('pointercancel', up);
    redo.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (done) return;
      sfx.flip();
      gi.clearRect(0, 0, px, px);
      ctx.repeat();
    });
  });
}
