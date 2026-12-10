// The fox's movement and everything it can touch. Tiles, y up, hero.x/y =
// bottom-left corner. Gentle on purpose: forgiving jumps (coyote time and a
// buffered tap), creatures only push you back, a hole calls a little cloud.
// `ev(name, thing)` reports what happened so play.js can sound and speak it.
// A theme's `float` (under the sea, in space) scales gravity down and every
// upward push by its square root: jumps as high, slower, so further.
export const P = { g: 40, run: 5.5, auto: 4, accel: 32, jump: 16, spring: 21.5, bounce: 11, w: 0.72, h: 0.92 };

export function makeHero(L) {
  return { x: 3, y: L.ground[3], vx: 0, vy: 0, w: P.w, h: P.h, on: 'g', face: 1, coyote: 0, jumpBuf: 0,
    invuln: 0, knock: 0, walk: 0, state: 'play', rescue: null };
}

const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function solidsNear(L, hr) {
  const out = [];
  for (let i = Math.max(0, Math.floor(hr.x) - 1); i <= Math.floor(hr.x + hr.w) + 1; i++) {
    const top = L.ground[i];
    if (top) out.push({ x: i, y: -6, w: 1, h: top + 6 });
  }
  for (const b of L.blocks) if (Math.abs(b.x - hr.x) < 3) out.push({ ...b, block: b });
  return out;
}

/** Platforms, creatures, boxes and pops: everything that moves on its own. */
export function stepWorld(L, dt, t) {
  for (const p of L.plats) {
    if (!p.axis) continue;
    const k = (1 - Math.cos(t * p.speed + p.phase)) / 2;
    const ox = p.x;
    const oy = p.y;
    if (p.axis === 'x') p.x = p.ax + k * p.range; else p.y = p.ay + k * p.range;
    p.dx = p.x - ox;
    p.dy = p.y - oy;
  }
  for (const f of L.foes) {
    f.t += dt;
    if (f.state === 'walk') {
      f.x += f.dir * 1.1 * dt;
      if (f.x < f.min) { f.x = f.min; f.dir = 1; }
      if (f.x > f.max) { f.x = f.max; f.dir = -1; }
    } else if (f.state === 'flee') {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy -= 18 * dt;
      if (f.t > 2) f.state = 'gone';
    }
  }
  for (const b of L.blocks) b.bump = Math.max(0, b.bump - dt);
  for (const s of L.springs) s.squash = Math.max(0, s.squash - dt);
  for (const p of L.pops) p.t += dt;
  L.pops = L.pops.filter((p) => p.t < 2.2);
}

export function stepHero(L, hr, inp, dt, ev) {
  hr.invuln = Math.max(0, hr.invuln - dt);
  if (hr.state === 'rescue') { rescueStep(L, hr, dt); return; }
  const goal = hr.state === 'goal'; // at the arch: no more running, just land and dance
  const fl = L.theme.float || 1;
  const up = Math.sqrt(fl);

  // run: the small world runs by itself, the big one follows the arrows
  const want = goal ? 0 : inp.auto ? P.auto : (inp.right - inp.left) * P.run;
  if (hr.knock > 0) hr.knock -= dt;
  else hr.vx += Math.max(-P.accel * dt, Math.min(P.accel * dt, want - hr.vx));
  if (Math.abs(want) > 0.1 && hr.knock <= 0) hr.face = Math.sign(want);
  hr.walk += Math.abs(hr.vx) * dt;

  // jump: a tap counts a moment before landing, and a moment after leaving an edge
  if (inp.jump && !goal) { hr.jumpBuf = 0.18; inp.jump = false; } else hr.jumpBuf = Math.max(0, hr.jumpBuf - dt);
  hr.coyote = hr.on ? 0.1 : Math.max(0, hr.coyote - dt);
  if (hr.jumpBuf > 0 && hr.coyote > 0) {
    hr.vy = P.jump * up; hr.on = null; hr.coyote = 0; hr.jumpBuf = 0;
    ev('jump');
  }

  // ride a moving platform
  if (hr.on && typeof hr.on === 'object') { hr.x += hr.on.dx; hr.y = hr.on.y; }
  hr.vy = Math.max(-22 * up, hr.vy - P.g * fl * dt);

  // horizontal, then vertical, against the ground and the boxes
  hr.blocked = false;
  hr.x = Math.max(0, hr.x + hr.vx * dt);
  for (const s of solidsNear(L, hr)) {
    if (!hit(hr, s)) continue;
    hr.x = hr.x + hr.w / 2 < s.x + s.w / 2 ? s.x - hr.w : s.x + s.w;
    hr.blocked = true;
  }
  const prevY = hr.y;
  hr.y += hr.vy * dt;
  hr.on = null;
  for (const s of solidsNear(L, hr)) {
    if (!hit(hr, s)) continue;
    if (hr.vy <= 0) { hr.y = s.y + s.h; hr.vy = 0; hr.on = 'g'; } else {
      hr.y = s.y - hr.h; hr.vy = 0;
      if (s.block) bumpBox(L, s.block, ev);
    }
  }
  // platforms are solid only from above
  for (const p of L.plats) {
    if (hr.vy > 0 || prevY < p.y - 0.05 || hr.y > p.y) continue;
    if (hr.x + hr.w <= p.x || hr.x >= p.x + p.w) continue;
    hr.y = p.y; hr.vy = 0; hr.on = p;
  }
  for (const s of L.springs) {
    if (hr.on !== 'g' || Math.abs(hr.y - s.y) > 0.01 || hr.x + hr.w < s.x + 0.2 || hr.x > s.x + 0.8) continue;
    hr.vy = P.spring * up; hr.on = null; s.squash = 0.3;
    ev('spring', s);
  }
  touchThings(L, hr, prevY, ev);
  if (hr.y < -2) startRescue(L, hr, ev);
  if (!goal && hr.x + hr.w > L.goalX) { hr.state = 'goal'; hr.x = L.goalX - hr.w / 2; ev('goal'); }
}

function bumpBox(L, b, ev) {
  b.bump = 0.25;
  if (b.item && !b.used) {
    b.used = true;
    L.pops.push({ item: b.item, x: b.x + 0.5, y: b.y + 1, t: 0 });
    ev('found', b.item);
  } else ev('box', b);
}

function touchThings(L, hr, prevY, ev) {
  const cx = hr.x + hr.w / 2;
  const cy = hr.y + hr.h / 2;
  for (const s of L.stars) {
    if (s.got || Math.abs(s.x - cx) > 0.7 || Math.abs(s.y - cy) > 0.8) continue;
    s.got = true;
    ev('star', s);
  }
  for (const f of L.foes) {
    if (f.state !== 'walk' || !hit(hr, f)) continue;
    if (hr.vy < 0 && prevY >= f.y + f.h * 0.4) {
      f.state = 'flee'; f.t = 0; f.vy = 7; f.vx = (f.x + 0.45 > cx ? 1 : -1) * 6;
      hr.vy = P.bounce * Math.sqrt(L.theme.float || 1);
      ev('stomp', f);
    } else if (hr.invuln <= 0) {
      const away = f.x + 0.45 > cx ? -1 : 1;
      hr.vx = away * 6; hr.vy = 7; hr.knock = 0.35; hr.invuln = 1.3; hr.on = null;
      f.dir = -away;
      ev('bump', f);
    }
  }
}

// Fell in a hole: a little cloud lifts the fox and sets it down after the hole.
function startRescue(L, hr, ev) {
  let i = Math.max(0, Math.floor(hr.x + hr.w / 2));
  while (i < L.len && !(L.ground[i] && L.ground[i + 1])) i += 1;
  hr.state = 'rescue';
  hr.rescue = { fx: hr.x, fy: -1, tx: i + 0.15, ty: L.ground[i], t: 0 };
  hr.vx = 0; hr.vy = 0;
  ev('cloud');
}

function rescueStep(L, hr, dt) {
  const r = hr.rescue;
  r.t = Math.min(1, r.t + dt / 1.6);
  const k = r.t * r.t * (3 - 2 * r.t);
  hr.x = r.fx + (r.tx - r.fx) * k;
  hr.y = r.fy + (r.ty - r.fy) * k + Math.sin(Math.PI * k) * 3;
  if (r.t >= 1) { hr.state = 'play'; hr.on = 'g'; hr.rescue = null; hr.y = r.ty; }
}
