// "Chaud ou froid" — something is hidden under one of the places of a scene
// (bushes, boxes, cushions, sand). Move the searcher — drag it (from anywhere
// on the scene) or tap where to look — and everything says how close it is:
// froid, tiède, chaud, brûlant (the thermometer, the searcher's body, a sound,
// the voice). Landing on a place looks under it; the right one pops open.
// Small world: a puppy and a few big places, a wrong one just says "cold".
// Big world: a magnifying glass, more places, and funny decoys (a sock, a
// frog that burps).
// opts: world ('small'|'big'), places [per level], decoys [per level],
//   scenes [how many scenes to choose from, per level]
import { h, pickOne, shuffle, freshTarget, flash } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { makeDraggable } from '../core/grab.js';
import { hcSay, TREASURES, DECOYS } from '../data/phrases-hotcold.js';
import { backdrop } from './backdrop/backdrop.js';
import { makeThermo } from './hotcold/thermo.js';
import { makeSearcher } from './hotcold/searcher.js';
import { SCENES, layPlaces, placeAt, openPlace } from './hotcold/places.js';
import { makeFeeler } from './hotcold/react.js';
import { hcSound } from './hotcold/sounds.js';

useStyle('hotcold', `
.hc-wrap { position: absolute; inset: 0; }
.hc-field { position: absolute; left: 0; top: 0; bottom: 0; right: 128px; touch-action: none; }
`);

const GLIDE_MS = 420; // a tap: the searcher slides there, then feels
let lastScene = null;

function nextScene(count) {
  const pool = Object.keys(SCENES).slice(0, count);
  lastScene = pickOne(pool.length > 1 ? pool.filter((s) => s !== lastScene) : pool);
  return lastScene;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function round(ctx) {
  const o = ctx.opts;
  const small = o.world !== 'big';
  const scene = nextScene(ctx.lv(o.scenes || [1, 2, 3]));
  backdrop(ctx, scene);
  const field = h('div', { class: 'hc-field', 'data-no-ripple': '' }); // every touch on it moves the searcher
  let feeler = null;
  const thermo = makeThermo(() => feeler.sentence());
  ctx.stage.append(h('div', { class: 'hc-wrap' }, field, thermo.el));

  const places = layPlaces(field, scene, ctx.lv(o.places || [3]), small);
  const goal = pickOne(places);
  const treasure = freshTarget(ctx, TREASURES);
  const decoys = shuffle(DECOYS);
  const decoyOf = new Map(shuffle(places.filter((p) => p !== goal)).slice(0, ctx.lv(o.decoys || [0])).map((p, i) => [p, decoys[i % decoys.length]]));

  const seeker = makeSearcher(small ? '🐶' : '🔍');
  field.append(seeker.el);
  const toPct = (pt) => {
    const f = field.getBoundingClientRect();
    return { x: clamp(((pt.x - f.left) / f.width) * 100, 4, 96), y: clamp(((pt.y - f.top) / f.height) * 100, 6, 94) };
  };
  const toPx = (p) => {
    const f = field.getBoundingClientRect();
    return { x: f.left + (f.width * p.x) / 100, y: f.top + (f.height * p.y) / 100 };
  };
  const start = { x: goal.pos.x < 50 ? 90 : 10, y: 13 };
  seeker.moveTo(start, true);
  feeler = makeFeeler(ctx, { field, thermo, seeker, place: goal.el });
  feeler.feel(toPx(start), 'quiet');

  ctx.hintTarget = goal.el; // the hand taps it (small world) or carries the searcher to it (big)
  if (!small) ctx.how = () => ({ move: 'drag', from: seeker.el, to: goal.el });
  ctx.ask(() => hcSay(small ? 'askSmall' : 'askBig'), { picture: '🌡️🎁' });

  await new Promise((resolve) => {
    let found = false;
    let turn = 0; // a newer touch makes an older one stop before it opens anything

    const aside = (p) => seeker.moveTo({ x: p.pos.x + (p.pos.x > 50 ? -15 : 15), y: p.pos.y - 22 }, true); // step aside: look!
    const gag = async (p, d) => {
      flash(p.el, 'gag', 1100);
      if (d.say === 'frog') hcSound.burp(); else hcSound.pouah();
      await ctx.say(hcSay(d.say));
    };

    const look = async (p) => {
      if (p === goal) {
        found = true;
        ctx.hintTarget = null; // nothing left to show
        ctx.how = null;
        aside(goal);
        sfx.pop();
        openPlace(goal, treasure.e);
        goal.el.classList.add('found');
        if (treasure.kind === 'animal') hcSound.giggle(); else sfx.chime();
        await ctx.say(hcSay(treasure.kind, word(treasure)));
        await ctx.right(goal.el);
        resolve();
        return;
      }
      const d = decoyOf.get(p);
      if (p.open) { if (d) await gag(p, d); return; }
      sfx.flip();
      aside(p);
      openPlace(p, d ? d.e : '💨');
      if (small) { ctx.misses += 1; ctx.onWrong?.(); } // the coach shows the right one
      if (d) await gag(p, d);
      else await ctx.say(hcSay('empty'));
    };

    const arrive = async (pt, my) => {
      const p = placeAt(places, pt);
      if (p === goal) found = true; // nothing else may start now
      await feeler.feel(pt, 'arrive');
      if (p && ctx.alive && (my === turn || p === goal)) await look(p);
    };

    makeDraggable(field, {
      mode: 'none',
      enabled: () => !found && ctx.alive,
      onTap: (el, pt) => {
        const my = ++turn;
        const at = toPct(pt);
        seeker.moveTo(at, true);
        const near = toPx(at);
        setTimeout(() => { if (my === turn && !found) arrive(near, my); }, GLIDE_MS);
      },
      onPick: () => { turn++; },
      onMove: (el, pt) => {
        const at = toPct(pt);
        seeker.moveTo(at, false);
        feeler.feel(toPx(at), 'live');
      },
      onDrop: (pt) => { const my = ++turn; arrive(toPx(toPct(pt)), my); return true; },
    });
  });
}
