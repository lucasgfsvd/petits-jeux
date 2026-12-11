// One round of "Super Araignée": the city, the hero, the thieves, and the
// frame loop that moves them. The whole city is the play field: a tap swings
// the hero there on a web line, dragging (from anywhere) makes the hero
// follow the finger. Touching a thief catches it (spiderhero/capture.js).
// mode 'all': catch every thief, in any order. 'kind' / 'hat' (big world,
// the listening twist): catch the one that is named — another one hops
// aside, "not me!" — then the next one is named.
// Resolves when every thief is in the van.
import { sleep } from '../../core/ui.js';
import { makeDraggable } from '../../core/grab.js';
import { shSay, countSay, KIDS } from '../../data/phrases-spiderhero.js';
import { makeCity } from './city.js';
import { makeHero } from './hero.js';
import { makeVillain } from './villains.js';
import { capture } from './capture.js';
import { shSfx } from './sounds.js';

const NOT_ME_MS = 1500;

/**
 * cfg: { kinds: [villain kind per thief], hats: [hat or null per thief], mode,
 *   count (say "un, deux…"), speed (vmin/s), reach (vmin: how near counts as a touch),
 *   ask(target) → { text: () => sentence, picture } }
 */
export async function playRound(ctx, cfg) {
  const city = makeCity(ctx.stage);
  await new Promise((r) => requestAnimationFrame(r)); // the city gets its size
  if (!ctx.alive) return;
  const size = { w: city.el.clientWidth, h: city.el.clientHeight };
  const ro = new ResizeObserver(() => { size.w = city.el.clientWidth; size.h = city.el.clientHeight; });
  ro.observe(city.el);
  const vmin = () => Math.min(innerWidth, innerHeight) / 100;
  const heroBox = () => ({ l: size.w * 0.06, r: size.w * 0.94, t: size.h * 0.14, b: size.h * 0.78, w: size.w, h: size.h });
  const thiefBox = () => ({ l: size.w * 0.1, r: size.w * 0.86, t: size.h * 0.24, b: size.h * 0.66 });

  const hero = makeHero(city.el, { x: size.w * 0.1, y: size.h * 0.6 }, heroBox);
  const n = cfg.kinds.length;
  const villains = cfg.kinds.map((kind, i) => makeVillain(city.el, kind, cfg.hats[i], {
    x: size.w * (0.38 + (0.48 * i) / Math.max(1, n - 1)) + (Math.random() - 0.5) * size.w * 0.06,
    y: size.h * (0.28 + Math.random() * 0.34),
    speed: cfg.speed * vmin(),
  }));
  // each thief's owner on the street (several balloon owners: other kids)
  const used = new Set();
  const owners = villains.map((v) => {
    const o = used.has(v.kind.loot.to) ? KIDS.find((k) => !used.has(k)) : v.kind.loot.to;
    used.add(o);
    return o;
  });
  const folk = city.folk(owners);

  let live = villains.slice();
  let target = null; // the thief to catch now (the named one, or the nearest)
  const catches = [];
  let caught = 0;

  const byDistance = () => live.slice().sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y));
  // all: the nearest thief; named: the one farthest from the hero (never one it already touches)
  const aim = (none = false) => {
    target = none ? null : cfg.mode === 'all' ? byDistance()[0] : byDistance().pop();
    for (const v of villains) v.el.classList.toggle('wanted', v === target && cfg.mode !== 'all');
    ctx.hintTarget = target?.el || null;
  };
  ctx.how = () => target && !target.caught && { move: 'drag', from: hero.el, to: target.el };
  const ask = () => {
    const q = cfg.ask(target);
    return ctx.ask(q.text, { picture: q.picture });
  };

  const take = (v) => {
    live = live.filter((x) => x !== v);
    caught += 1;
    const k = caught;
    const named = cfg.mode !== 'all';
    let said = null;
    catches.push(capture(ctx, {
      city: city.el, hero, v, folk: folk[villains.indexOf(v)], van: city.van,
      say: () => (said = ctx.say(cfg.count ? countSay(k) : shSay('caught'))),
      thanks: () => (named ? Promise.resolve() : ctx.say(shSay('thanks', v.kind.loot))),
    }));
    aim(named); // named: no one is wanted until the next one is named
    if (named && live.length) sleep(1300).then(() => said).then(() => { if (ctx.alive && live.length) { aim(); ask(); } });
  };

  const touchWhileMoving = (v, now) => {
    if (v === target || cfg.mode === 'all') { take(v); return; }
    if (!target) return; // between two names
    if (now - (v.no || 0) < NOT_ME_MS) return;
    v.no = now;
    v.dodge(hero);
    shSfx.notMe();
    if (hero.mode === 'idle') return; // it walked into the hero: no one's fault
    ctx.say(shSay('notMe'));
    ctx.misses += 1;
    ctx.onWrong?.(); // the coach shows the right one
  };

  // the frame loop: transforms only
  let last = performance.now();
  const frame = (now) => {
    if (!ctx.alive || !city.el.isConnected) { ro.disconnect(); return; }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    hero.step(dt);
    hero.draw();
    const box = thiefBox();
    const reach = cfg.reach * vmin();
    for (const v of live) {
      v.step(dt, box);
      v.draw();
    }
    for (const v of live.slice()) if (Math.hypot(v.x - hero.x, v.y - hero.y) < reach) touchWhileMoving(v, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const local = (pt) => {
    const r = city.el.getBoundingClientRect();
    return { x: pt.x - r.left, y: pt.y - r.top };
  };
  makeDraggable(city.el, {
    mode: 'none',
    enabled: () => ctx.alive,
    onTap: (_, pt) => hero.swingTo(local(pt)),
    onMove: (_, pt) => hero.follow(local(pt)),
    onDrop: () => { hero.release(); return true; },
  });

  aim();
  ask();
  while (live.length && ctx.alive) await sleep(150);
  await Promise.all(catches);
  if (!ctx.alive) return;
  // every thief is in the van: off it goes, everyone cheers
  ctx.hintTarget = null;
  hero.cheer();
  shSfx.van();
  city.van.go();
  await ctx.say(shSay('allDone'));
  await sleep(600);
}
