// One walk through a level: canvas, score corner, controls, the frame loop,
// and what each event sounds and says. Resolves { stars, found } at the
// balloon arch, or null if the game was closed.
import { h } from '../../core/ui.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { jumpPhrase } from '../../data/phrases-jump.js';
import { makeHero, stepWorld, stepHero } from './physics.js';
import { drawWorld } from './draw-world.js';
import { drawActors } from './draw-actors.js';
import { makeControls } from './controls.js';
import { jumpSfx } from './sounds.js';

const ROWS = 11; // the picture is 11 tiles tall

export function playLevel(ctx, wrap, L, auto) {
  const canvas = h('canvas', { class: 'jr-canvas' });
  const res = { stars: 0, found: [] };
  const starEl = speakable(h('div', { class: 'jr-hud left' }), () => jumpPhrase('starsTotal', res.stars));
  const bag = h('div', { class: 'jr-hud right' });
  wrap.replaceChildren(canvas, starEl, bag);
  const g = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const v = { W: 0, H: 0, T: 40, cam: 0 };
  const fit = () => {
    const r = wrap.getBoundingClientRect();
    v.W = r.width; v.H = r.height; v.T = v.H / ROWS;
    canvas.width = Math.round(v.W * dpr); canvas.height = Math.round(v.H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(wrap);
  const pad = makeControls(wrap, canvas, auto);
  const hero = makeHero(L);
  window.__pjJump = { L, hero, res }; // read by tests
  const hud = () => { starEl.textContent = `⭐ ${res.stars}`; };
  hud();

  // Names matter more than counts: a count never cuts a name being said.
  let quietUntil = performance.now() + 4500; // let the world's name and the how-to be heard
  const say = (text, now, important = false) => {
    if (!important && now < quietUntil) return;
    if (important) quietUntil = now + 1800;
    ctx.say(text);
  };
  let lastOops = 0;
  let wallSince = 0;

  return new Promise((resolve) => {
    let last = performance.now();
    let t = 0;
    let doneAt = 0;
    const end = (value) => { ro.disconnect(); pad.destroy(); window.__pjJump = null; resolve(value); };
    const frame = (now) => {
      if (!ctx.alive) { end(null); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const ev = (name, thing) => onEvent(name, thing, now);
      stepWorld(L, dt, t);
      stepHero(L, hero, pad.inp, dt, ev);
      if (auto && hero.blocked && hero.on) {
        if (!wallSince) wallSince = now;
        if (now - wallSince > 1500) { wallSince = now + 4000; say(jumpPhrase('jumpHint'), now); }
      } else if (wallSince && now > wallSince) wallSince = 0;
      const maxCam = Math.max(0, L.len - v.W / v.T);
      const want = Math.max(0, Math.min(maxCam, hero.x - (v.W / v.T) * 0.33));
      v.cam += (want - v.cam) * Math.min(1, dt * 8);
      drawWorld(g, v, L, t);
      drawActors(g, v, L, hero, t);
      if (doneAt && now - doneAt > 1200) { end(res); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    function onEvent(name, thing, now) {
      if (name === 'jump') jumpSfx.jump();
      else if (name === 'star') {
        res.stars += 1; hud(); jumpSfx.star();
        say(jumpPhrase('count', res.stars), now);
      } else if (name === 'found') {
        jumpSfx.pop();
        res.found.push(thing);
        bag.append(speakable(h('span', { class: 'jr-item' }, thing.e), word(thing)));
        say(jumpPhrase('found', word(thing)), now, true);
      } else if (name === 'box') jumpSfx.box();
      else if (name === 'stomp') { jumpSfx.boing(); say(jumpPhrase('boing'), now); }
      else if (name === 'bump') {
        jumpSfx.bump();
        if (now - lastOops > 4000) { lastOops = now; say(jumpPhrase('oops'), now); }
      } else if (name === 'spring') { jumpSfx.spring(); say(jumpPhrase('spring'), now); }
      else if (name === 'cloud') { jumpSfx.cloud(); say(jumpPhrase('cloud'), now, true); }
      else if (name === 'goal') doneAt = now;
    }
  });
}
