// Jigsaw: one big emoji cut into 2/4/6/9 pieces; drag each piece to its place.
// opts: pool, pieces: [per level]
import { h, shuffle, sleep, freshTarget } from '../core/ui.js';
import { draggable, hits } from '../core/drag.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { phrase } from '../data/phrases.js';
import { useStyle } from '../core/style.js';

useStyle('puzzle', `
.pz-wrap { display: flex; align-items: center; justify-content: center; gap: clamp(16px, 4vw, 48px); width: 100%; flex-wrap: wrap; }
.pz-board { position: relative; border-radius: 18px; background: #fff; box-shadow: var(--shadow); }
.pz-board > canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .22; border-radius: 18px; }
.pz-slot { position: absolute; outline: 2px dashed #d7ccc8; outline-offset: -2px; }
.pz-tray { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; max-width: 520px; }
.pz-piece { display: block; border-radius: 6px; box-shadow: 0 4px 0 rgba(0,0,0,.15); }
.pz-slot .pz-piece { box-shadow: none; border-radius: 0; }
`);

const GRID = { 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3] };
const BGS = ['#e1f5fe', '#fce4ec', '#f1f8e9', '#fff3e0', '#ede7f6'];

function drawImage(item, size) {
  const dpr = window.devicePixelRatio || 1;
  const c = document.createElement('canvas');
  c.width = c.height = Math.round(size * dpr);
  const g = c.getContext('2d');
  g.fillStyle = BGS[item.id.length % BGS.length];
  g.fillRect(0, 0, c.width, c.height);
  g.font = `${c.width * 0.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(item.e, c.width / 2, c.height * 0.54);
  return c;
}

function cutPiece(src, col, row, cols, rows, w, hgt) {
  const c = document.createElement('canvas');
  const sw = src.width / cols;
  const sh = src.height / rows;
  c.width = Math.round(sw);
  c.height = Math.round(sh);
  c.getContext('2d').drawImage(src, col * sw, row * sh, sw, sh, 0, 0, c.width, c.height);
  c.className = 'pz-piece';
  c.style.width = `${w}px`;
  c.style.height = `${hgt}px`;
  return c;
}

export async function round(ctx) {
  const item = freshTarget(ctx, ctx.pool());
  const count = ctx.lv(ctx.opts.pieces || [2, 4, 4]);
  const [cols, rows] = GRID[count] || GRID[4];
  const r = ctx.stage.getBoundingClientRect();
  const size = Math.max(200, Math.min(380, r.height * 0.62, r.width * 0.45));
  const pw = size / cols;
  const ph = size / rows;

  const img = drawImage(item, size);
  const board = h('div', { class: 'pz-board', style: { width: `${size}px`, height: `${size}px` } }, img);
  const slots = [];
  const pieces = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const slot = h('div', { class: 'pz-slot', style: { left: `${col * pw}px`, top: `${row * ph}px`, width: `${pw}px`, height: `${ph}px` } });
      board.append(slot);
      slots.push(slot);
      pieces.push(cutPiece(img, col, row, cols, rows, pw, ph));
    }
  }
  const tray = h('div', { class: 'pz-tray' }, ...shuffle(pieces));
  ctx.stage.append(h('div', { class: 'pz-wrap' }, board, tray));
  ctx.hintTarget = pieces[0];
  ctx.ask(() => phrase('puzzle'));
  ctx.how = () => ctx.hintTarget && { move: 'drag', from: ctx.hintTarget, to: slots[pieces.indexOf(ctx.hintTarget)] };

  let left = pieces.length;
  await new Promise((resolve) => {
    pieces.forEach((p, i) => {
      draggable(p, {
        places: slots,
        onDrop: async (pt, el) => {
          if (!hits(pt, slots[i], Math.min(pw, ph) * 0.35)) {
            if (hits(pt, board, 0)) ctx.wrong(null);
            return false;
          }
          el.style.transform = '';
          el.classList.add('done');
          slots[i].append(el);
          sfx.drop();
          left -= 1;
          ctx.hintTarget = pieces.find((q) => !q.classList.contains('done')) || null;
          if (left === 0) resolve();
          return true;
        },
      });
    });
  });
  img.style.opacity = '1';
  await ctx.say(word(item));
  await sleep(200);
  await ctx.right(board);
}
