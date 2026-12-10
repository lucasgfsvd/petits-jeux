// Le train / きしゃ: a train set. Pieces of track are missing (dashed gaps
// showing faintly the piece that fits); carry each piece from the box into
// its gap, then touch the engine: it whistles and runs along what was built
// to the station, where its passengers (or cargo) hop off. Round = arrival.
// opts.big: the 5-year-old's world — the route turns between three rows,
// curves to match, more gaps, a spare piece that fits nowhere.
import { h, sleep, shuffle, pickOne, sample, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { speakable } from '../core/spoken.js';
import { sparkle } from '../core/celebrate.js';
import { draggable } from '../core/drag.js';
import { trainWords, trainPhrase, riders, cargo } from '../data/phrases-train.js';
import { makeRoute, ridePath, walker, isCurve, SHAPES } from './train/route.js';
import { makeBoard } from './train/board.js';
import { makeTrain, GAP } from './train/ride.js';
import { trackSvg } from './train/track.js';
import { trainSfx } from './train/sounds.js';

useStyle('train', `
.game.train .stage { gap: clamp(10px, 2.5vh, 24px); }
.tn-tray { display: flex; gap: clamp(10px, 2vw, 22px); justify-content: center; padding: 10px 18px; border-radius: 26px; background: #d7ccc8; box-shadow: var(--shadow); }
.tn-piece { border-radius: 18px; background: #aed581; box-shadow: var(--shadow); overflow: hidden; }
.tn-piece.done { visibility: hidden; }
.tn-tray.empty { opacity: 0; transition: opacity .5s; }
`);

/** The gaps: big world — at least one curve, so the shape matters. */
function pickGaps(cells, n, big) {
  if (!big) return shuffle(cells).slice(0, n);
  const curves = shuffle(cells.filter((k) => isCurve(k.shape)));
  return [...curves.slice(0, 1), ...shuffle([...curves.slice(1), ...cells.filter((k) => !isCurve(k.shape))])].slice(0, n);
}

export async function round(ctx) {
  const big = !!ctx.opts.big;
  const cols = 5;
  const rows = big ? 3 : 1;
  const wagons = big ? 2 : 1;
  const left = 1 + wagons * GAP;
  const s = ctx.stage.getBoundingClientRect();
  const cell = Math.floor(Math.min(s.width / (left + cols + 1.4), (s.height - 200) / rows, 150));
  const route = makeRoute(cols, rows, big ? ctx.lv([1, 2, 2]) : 0);
  const gaps = pickGaps(route.cells, ctx.lv(big ? [2, 3, 4] : [1, 2, 3]), big);
  const board = makeBoard(route, cols, rows, gaps, { cell, left });
  const load = big && Math.random() < 0.5 ? sample(cargo, wagons) : sample(riders, wagons);
  const train = makeTrain(board, walker(ridePath(route, cols)), { cell, wagons, load });
  speakable(train.engine, word(trainWords.train));
  train.engine.dataset.tap = '';

  const shapes = gaps.map((k) => k.shape);
  const spare = big && ctx.level > 0 ? SHAPES.filter((x) => !shapes.includes(x)) : [];
  const pieces = shuffle([...shapes, ...(spare.length ? [pickOne(spare)] : [])])
    .map((shape) => { const p = trackSvg(shape, 'tn-piece'); p.dataset.shape = shape; p.style.width = p.style.height = `${Math.max(cell, 92)}px`; return p; });
  const tray = h('div', { class: 'tn-tray' }, ...pieces);
  ctx.stage.append(board.el, tray);

  // the next gap along the track, and a piece from the box that fits it
  const open = () => board.holes.filter((g) => !g.classList.contains('filled'));
  const pieceFor = (g) => g && pieces.find((p) => !p.classList.contains('done') && p.dataset.shape === g.dataset.shape);
  let ready = false;
  const point = () => { ctx.hintTarget = pieceFor(open()[0]) || (ready ? train.engine : null); };
  ctx.how = () => (open().length && ctx.hintTarget ? { move: 'drag', from: ctx.hintTarget, to: open()[0] } : null);
  point();
  ctx.ask(() => trainPhrase(big ? 'layBig' : 'lay'), { picture: trackSvg('EW', 'tn-svg') });

  const go = new Promise((resolve) => {
    train.engine.addEventListener('pointerdown', () => {
      if (!ready) { trainSfx.whistle(); flash(train.engine, 'hop', 700); return; }
      ready = false;
      ctx.hintTarget = null;
      resolve();
    });
  });

  for (const piece of pieces) {
    draggable(piece, {
      places: open,
      onDrop: async (pt, el) => {
        const near = open().map((g) => { const r = g.getBoundingClientRect(); return { g, d: Math.hypot(pt.x - r.left - r.width / 2, pt.y - r.top - r.height / 2) }; })
          .sort((a, b) => a.d - b.d)[0];
        if (!near || near.d > cell * 0.8) return false;
        if (near.g.dataset.shape !== el.dataset.shape) {
          ctx.wrong(el);
          flash(near.g, 'wiggle');
          ctx.say(trainPhrase('noFit'));
          return false;
        }
        el.classList.add('done');
        near.g.classList.add('filled');
        near.g.replaceChildren(trackSvg(el.dataset.shape));
        speakable(near.g, word(trainWords.rails));
        trainSfx.clack();
        sparkle(near.g, 6);
        if (open().length) { point(); ctx.say(trainPhrase('more')); return true; }
        ready = true;
        point();
        if (!pieces.some((p) => !p.classList.contains('done'))) tray.classList.add('empty');
        trainSfx.whistle();
        ctx.ask(() => trainPhrase('go'), { picture: '🚂' });
        return true;
      },
    });
  }

  await go;
  if (!ctx.alive) return;
  trainSfx.whistle();
  ctx.say(trainPhrase('toot'));
  await train.go();
  if (!ctx.alive) return;
  await train.unload();
  sfx.good();
  sparkle(board.station, 12);
  await ctx.say(trainPhrase(load.some((x) => cargo.includes(x)) ? 'unload' : 'arrive'));
  await sleep(400);
}
