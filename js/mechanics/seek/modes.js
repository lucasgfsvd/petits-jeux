// What a find-it scene asks for. Each mode returns step(i) for the i-th find:
// { objects (new set, or null to keep the scene), show (Node or null),
//   ask() → instruction, picture (what is asked, for the bubble), hits(obj) → is it right, name(obj) → its word }.
import { h, sample, shuffle, pickOne } from '../../core/ui.js';
import { word, label } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { phrase } from '../../data/phrases.js';
import { seekPhrase } from '../../data/phrases-seek.js';
import { colors } from '../../data/basics.js';
import { objectFace } from './scene.js';
import { visual } from '../../core/render.js';
import { swatch } from '../../core/bubble.js';

const asObjects = (items, kind) => items.map((item, i) => ({ item, face: objectFace(item, kind, i) }));

/** Pick `n` targets, the first never equal to the previous round's last. */
function targetsFrom(ctx, items, n) {
  const first = items.filter((x) => x !== ctx.last);
  const list = [pickOne(first.length ? first : items), ...shuffle(items)];
  const out = [...new Set(list)].slice(0, n);
  ctx.last = out[out.length - 1];
  return out;
}

function wordMode(ctx, finds) {
  const o = ctx.opts;
  const pool = ctx.pool();
  const count = Math.min(ctx.lv(o.count || [8, 10, 12]), pool.length);
  const items = sample(pool, count);
  const say = (it) => (o.say ? o.say(it) : word(it));
  const targets = targetsFrom(ctx, items, finds);
  const objects = asObjects(items, o.kind);
  return (i) => ({
    objects: i === 0 ? objects : null,
    ask: () => phrase(o.prompt || 'whereIs', say(targets[i])),
    picture: () => visual(targets[i], o.kind === 'shape' || o.kind === 'number' || o.kind === 'letter' ? o.kind : 'emoji'),
    hits: (obj) => obj.data.item === targets[i],
    name: (obj) => say(obj.data.item),
  });
}

function colorMode(ctx, finds) {
  const pal = ctx.opts.colors || colors.slice(0, 6);
  const count = ctx.lv(ctx.opts.count || [8, 10, 12]);
  const used = sample(pal, Math.min(pal.length, Math.max(3, Math.ceil(count / 2))));
  const objects = [];
  for (let k = 0; objects.length < count && k < 40; k++) {
    const c = used[k % used.length];
    const e = c.things[Math.floor(k / used.length) % c.things.length];
    if (!objects.some((x) => x.face.textContent === e)) objects.push({ color: c, face: objectFace({ e }, 'emoji') });
  }
  const colorWord = (c) => label(c);
  let target = null;
  return (i) => ({
    objects: i === 0 ? objects : null,
    pickTarget: (objs) => {
      const left = [...new Set(objs.filter((x) => !x.found).map((x) => x.data.color))].filter((c) => c !== ctx.last);
      target = pickOne(left.length ? left : objs.map((x) => x.data.color));
      ctx.last = target;
    },
    ask: () => seekPhrase('findColor', colorWord(target)),
    picture: () => swatch(target.hex),
    hits: (obj) => obj.data.color === target,
    name: (obj) => seekPhrase('colorOf', colorWord(obj.data.color)),
  });
}

function twinMode(ctx) {
  const pool = ctx.pool();
  const count = ctx.lv(ctx.opts.count || [5, 7, 9]);
  return () => {
    const target = pickOne(pool.filter((x) => x !== ctx.last)) || pickOne(pool);
    ctx.last = target;
    const items = shuffle([target, ...sample(pool, count - 1, [target])]);
    return {
      objects: asObjects(items),
      show: speakable(h('div', { class: 'show sk-show' }, h('span', { class: 'emo' }, target.e)), word(target)),
      ask: () => seekPhrase('twinShown'),
      picture: target.e,
      hits: (obj) => obj.data.item === target,
      name: (obj) => word(obj.data.item),
    };
  };
}

const SCALES = [0.38, 0.55, 0.72, 0.88, 1];

function sizeMode(ctx) {
  const pool = ctx.pool().filter((x) => x.e);
  return () => {
    const item = pickOne(pool.filter((x) => x !== ctx.last)) || pickOne(pool);
    ctx.last = item;
    ctx.wantBig = !ctx.wantBig;
    const want = ctx.wantBig;
    const n = ctx.lv(ctx.opts.count || [3, 4, 5]);
    const scales = n >= 5 ? SCALES : sample(SCALES, n);
    const best = want ? Math.max(...scales) : Math.min(...scales);
    return {
      objects: shuffle(scales).map((scale) => ({ item, scale, face: objectFace(item) })),
      ask: () => phrase(want ? 'biggest' : 'smallest'),
      hits: (obj) => obj.data.scale === best,
      name: () => word(item),
    };
  };
}

function oddMode(ctx) {
  const groups = ctx.opts.groups;
  return () => {
    let main = pickOne(groups.filter((g) => g !== ctx.last)) || pickOne(groups);
    ctx.last = main;
    const intruder = pickOne(pickOne(groups.filter((g) => g !== main)));
    const n = ctx.lv(ctx.opts.count || [5, 6, 7]);
    const items = shuffle([intruder, ...sample(main, Math.min(n - 1, main.length))]);
    return {
      objects: asObjects(items),
      ask: () => phrase('oddOne'),
      hits: (obj) => obj.data.item === intruder,
      name: (obj) => word(obj.data.item),
    };
  };
}

export const MODES = { word: wordMode, color: colorMode, twin: twinMode, size: sizeMode, odd: oddMode };
