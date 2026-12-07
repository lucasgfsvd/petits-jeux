// One race: countdown, 3 laps, steering with a finger, stars / puddles /
// turbo pads, three animal karts to race. Resolves { place: 0|1|2, stars }.
// Test hook: window.__pjFast = { speed: 4, autopilot: true } runs it faster.
import { h, sleep } from '../../core/ui.js';
import { speakable } from '../../core/spoken.js';
import { sportsPhrase, countdownWords } from '../../data/phrases-sports.js';
import { sports, engine } from '../sports/sounds.js';
import { buildTrack, render, SEG, PLAYER_Z } from './track.js';

const LAPS = 3;
const MAX = 34 * SEG; // top speed: 34 segments per second

export async function runRace(ctx, wrap, player, rivals) {
  const track = buildTrack();
  const L = track.length;
  const canvas = h('canvas', { class: 'kart-canvas', 'data-tap': '' });
  const lapEl = speakable(h('div', { class: 'kart-hud left' }), () => sportsPhrase('lapHud', Math.min(st.lap, LAPS)));
  const starEl = speakable(h('div', { class: 'kart-hud right' }), () => sportsPhrase('starsCaught', st.stars));
  const big = h('div', { class: 'kart-big' });
  wrap.replaceChildren(canvas, lapEl, starEl, big);
  const g = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let W = 0;
  let H = 0;
  const fit = () => {
    const r = wrap.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(wrap);

  const st = {
    pos: 0, x: 0, speed: 0, lap: 1, stars: 0, boost: 0, sky: 0,
    player,
    karts: rivals.map((r, i) => ({ ...r, z: (4 + i * 4) * SEG, dist: (4 + i * 4) * SEG, x: [-0.5, 0.5, 0][i], top: 0.74 + i * 0.03, phase: i * 2 })),
  };
  const hud = () => { lapEl.textContent = `🏁 ${Math.min(st.lap, LAPS)}/${LAPS}`; starEl.textContent = `⭐ ${st.stars}`; };
  hud();
  render(g, W, H, track, st);

  // steering: the kart follows the finger left / right
  let target = null;
  const steer = (e) => { const r = canvas.getBoundingClientRect(); target = ((e.clientX - r.left) / r.width - 0.5) * 2.8; };
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); steer(e); });
  canvas.addEventListener('pointermove', (e) => { if (target !== null) steer(e); });
  const release = () => { target = null; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // countdown
  const words = countdownWords();
  for (let i = 0; i < words.length && ctx.alive; i++) {
    big.textContent = ['3️⃣', '2️⃣', '1️⃣', '🏁'][i];
    sports.beep(i === 3);
    ctx.say(words[i]);
    await sleep(window.__pjFast ? 100 : 850);
  }
  big.textContent = '';
  ctx.say(sportsPhrase('steer'));
  const motor = engine();
  let lastSaid = 0;
  const sayOnce = (text, now) => { if (now - lastSaid > 2500) { lastSaid = now; ctx.say(text); } };

  const result = await new Promise((resolve) => {
    let last = performance.now();
    const frame = (now) => {
      if (!ctx.alive) { resolve(null); return; }
      const fast = window.__pjFast;
      const dt = Math.min(0.05, (now - last) / 1000) * (fast?.speed || 1);
      last = now;
      step(dt, now);
      render(g, W, H, track, st);
      if (st.lap > LAPS) { resolve(finish()); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  motor.stop();
  ro.disconnect();
  return result;

  function step(dt, now) {
    const segAt = (z) => track.segs[Math.floor(z / SEG) % track.segs.length];
    const here = segAt(st.pos + PLAYER_Z);
    const fast = window.__pjFast;
    if (fast?.autopilot) target = autopilot();
    const top = (st.boost > 0 ? 1.5 : 1) * (Math.abs(st.x) > 1.05 ? 0.5 : 1);
    st.speed += (st.speed < top ? 0.9 : -1.2) * dt;
    st.speed = Math.max(0, Math.min(st.speed, top));
    st.boost = Math.max(0, st.boost - dt);
    // curves push the kart outward a little; with no finger it drifts back to the middle
    st.x -= here.curve * st.speed * dt * 0.045;
    if (target !== null) st.x += (Math.max(-1.3, Math.min(1.3, target)) - st.x) * Math.min(1, dt * 5);
    else st.x += (0 - st.x) * Math.min(1, dt * 0.6);
    st.sky += here.curve * st.speed * dt * 0.01;
    const before = st.pos;
    st.pos = (st.pos + st.speed * MAX * dt) % L;
    if (st.pos < before) { // crossed the line
      st.lap += 1;
      track.segs.forEach((s) => s.items.forEach((it) => { it.taken = false; }));
      if (st.lap <= LAPS) ctx.say(st.lap === LAPS ? sportsPhrase('lastLap') : sportsPhrase('lap', st.lap));
      hud();
    }
    motor.set(st.speed);
    for (const it of here.items) {
      if (it.taken || Math.abs(it.off - st.x) > 0.3) continue;
      it.taken = true;
      if (it.kind === 'star') { st.stars += 1; sports.ding(); hud(); }
      if (it.kind === 'puddle') { st.speed *= 0.45; sports.splash(); sayOnce(sportsPhrase('splash'), now); }
      if (it.kind === 'boost') { st.boost = 1.6; sports.boost(); sayOnce(sportsPhrase('boost'), now); }
    }
    const me = (st.lap - 1) * L + st.pos;
    for (const k of st.karts) {
      const gap = k.dist - me;
      // Keep it close but let the child win most races: a rival ahead of the
      // child always drives slower than the child's top speed; one far behind catches up a bit.
      const ahead = gap - PLAYER_Z;
      const pace = ahead > 6 * SEG ? 0.7 : ahead > 0 ? 0.8 : ahead < -25 * SEG ? 0.92 : k.top;
      k.dist += pace * MAX * dt;
      k.z = k.dist % L;
      k.x = Math.sin(now / 1400 + k.phase) * 0.55;
      if (k.bump) k.x += st.x > k.x ? -0.4 : 0.4; // a bumped rival moves out of the way
      k.bump = Math.max(0, (k.bump || 0) - dt);
      if (!k.bump && Math.abs(gap - PLAYER_Z) < SEG * 0.8 && Math.abs(k.x - st.x) < 0.35) {
        k.bump = 1.5; // a bump only makes a noise and moves the rival aside
        sports.bump();
      }
    }
  }

  function autopilot() {
    for (let n = 1; n < 12; n++) {
      const s = track.segs[(Math.floor((st.pos + PLAYER_Z) / SEG) + n) % track.segs.length];
      const it = s.items.find((i) => !i.taken && i.kind !== 'puddle');
      if (it) return it.off;
    }
    return 0;
  }

  function finish() {
    const me = LAPS * L;
    const ahead = st.karts.filter((k) => k.dist > me).length;
    return { place: Math.min(ahead, 2), stars: st.stars };
  }
}
