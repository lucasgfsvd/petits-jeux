// One race on one track: countdown, laps counted aloud, steering by holding
// a side of the screen, stars / turbo pads / gifts, three friendly rivals.
// Resolves { place: 0…3, stars, order: [karts, first to last] } (null if closed).
// Test hook: window.__pjFast = { speed: 4 } runs it faster and exposes
// window.__pjKart = { st, track } to read positions.
import { h, sleep } from '../../core/ui.js';
import { label } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { kartPhrase, kartCountdown } from '../../data/phrases-kart.js';
import { sports, engine } from '../sports/sounds.js';
import { buildTrack } from './track.js';
import { WORLD, startGrid, step } from './physics.js';
import { render, moveCamera } from './draw.js';
import { steering } from './controls.js';

const RANK = ['🥇', '🥈', '🥉', '4️⃣'];

export async function runRace(ctx, wrap, { theme, me, rivals, world }) {
  const cfg = WORLD[world] || WORLD.small;
  const track = buildTrack(theme);
  const st = startGrid(track, me, rivals);
  const cam = {};
  const canvas = h('canvas', { class: 'kart-canvas', 'data-tap': '' });
  const lapEl = speakable(h('div', { class: 'kart-hud left' }), () => kartPhrase('lapHud', curLap(), cfg.laps));
  const rankEl = speakable(h('div', { class: 'kart-hud mid' }), () => kartPhrase('position', st.rank));
  const starEl = speakable(h('div', { class: 'kart-hud right' }), () => kartPhrase('starsCaught', st.me.stars));
  const big = h('div', { class: 'kart-big' });
  wrap.replaceChildren(canvas, lapEl, rankEl, starEl, big);
  const g = canvas.getContext('2d', { alpha: false });
  const view = { w: 0, h: 0, dpr: Math.min(window.devicePixelRatio || 1, 2) };
  const fit = () => {
    const r = wrap.getBoundingClientRect();
    view.w = r.width;
    view.h = r.height;
    canvas.width = Math.round(view.w * view.dpr);
    canvas.height = Math.round(view.h * view.dpr);
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(wrap);
  if (window.__pjFast) window.__pjKart = { st, track };

  const curLap = () => Math.min(st.me.lap + 1, cfg.laps);
  const hud = () => {
    lapEl.textContent = `🏁 ${curLap()}/${cfg.laps}`;
    rankEl.textContent = RANK[st.rank];
    starEl.textContent = `⭐ ${st.me.stars}`;
  };
  hud();
  moveCamera(cam, st.me, 0);
  render(g, view, track, st, cam, 0);

  // words: important ones always; chatter only when nothing was said lately
  let lastSaid = -10;
  const talk = (text, gap = 0) => {
    const now = performance.now() / 1000;
    if (now - lastSaid < gap) return;
    lastSaid = now;
    ctx.say(text);
  };
  const colour = (k) => label(k.color);
  const wheel = steering(canvas, wrap, (side) => talk(kartPhrase(side < 0 ? 'left' : 'right'), 3));
  ctx.how = () => ({ move: 'hold', from: wrap.querySelector('.kart-pad.left') }); // the showing hand turns left

  const words = kartCountdown();
  for (let i = 0; i < words.length && ctx.alive; i++) {
    big.textContent = ['3', '2', '1', '🏁'][i];
    big.classList.toggle('go', i === 3);
    sports.beep(i === 3);
    ctx.say(words[i]);
    await sleep(window.__pjFast ? 120 : 900);
  }
  big.textContent = '';
  if (!ctx.alive) { ro.disconnect(); return null; }
  talk(kartPhrase('steer'));
  const motor = engine();

  const ev = [];
  const result = await new Promise((resolve) => {
    let last = performance.now();
    const frame = (now) => {
      if (!ctx.alive) { resolve(null); return; }
      let dt = Math.min(0.25, (now - last) / 1000) * (window.__pjFast?.speed || 1);
      last = now;
      st.steer = wheel.value;
      while (dt > 0) { // small physics steps, whatever the frame rate
        const d = Math.min(dt, 1 / 30);
        dt -= d;
        step(st, track, cfg, d, ev);
        moveCamera(cam, st.me, d);
      }
      motor.set(st.me.v / cfg.top);
      for (const e of ev.splice(0)) react(e);
      render(g, view, track, st, cam, now / 1000);
      if (st.me.lap >= cfg.laps) { resolve(finish()); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  motor.stop();
  ro.disconnect();
  wheel.clear();
  return result;

  function react(e) {
    if (e.type === 'lap') {
      hud();
      if (e.lap >= cfg.laps) return;
      sports.whistle();
      talk(e.lap + 1 === cfg.laps ? kartPhrase('lastLap') : kartPhrase('lap', e.lap + 1));
    } else if (e.type === 'star') {
      sports.ding(); hud();
      if (e.n <= 20) talk(kartPhrase('starCount', e.n), 0.8); // counted aloud up to 20
    } else if (e.type === 'boost') {
      sports.boost();
      talk(kartPhrase('boost'), 1.5);
    } else if (e.type === 'gift') {
      sports.boost(); sports.ding(); hud();
      talk(kartPhrase(e.what === 'turbo' ? 'giftTurbo' : 'giftStars'));
    } else if (e.type === 'edge') {
      sports.bump();
      talk(kartPhrase('edge'), 4);
    } else if (e.type === 'bump') {
      sports.bump();
      talk(kartPhrase('bumpKart', colour(e.who)), 2);
    } else if (e.type === 'pass' || e.type === 'passed') {
      hud();
      if (e.type === 'pass' && e.rank === 0) talk(kartPhrase('position', 0));
      else if (e.type === 'pass' && e.who) talk(kartPhrase('pass', colour(e.who)), 1.5);
      else talk(kartPhrase('position', e.rank), 5);
    }
  }

  function finish() {
    const order = [st.me, ...st.rivals].sort((a, b) => (b === st.me ? b.prog : b.s) - (a === st.me ? a.prog : a.s));
    return { place: st.rank, stars: st.me.stars, order };
  }
}
