// How the karts move. The child's kart drives itself forward; left/right only
// bends its heading, and a steering assist pulls it back along the road
// (strong in the small world, so it follows the curves by itself; light in
// the big world, so curves need steering). The road edges are soft: the kart
// bounces back inward, a little slower, and never stops. Rivals run on rails
// (distance along the road + a drifting lane) with rubber-banding, so the
// race stays close and the child usually ends on the podium.
import { HW, STEP, nearest, pointAt } from './track.js';

export const WORLD = {
  small: { top: 230, turn: 2.0, assist: 4.5, centre: 0.5, kerb: 1, laps: 2, rival: [0.7, 0.76, 0.82], ahead: 0.6, behind: 0.98 },
  big: { top: 270, turn: 2.4, assist: 0.45, centre: 0, kerb: 0.62, laps: 3, rival: [0.82, 0.87, 0.92], ahead: 0.68, behind: 0.95 },
};
const KART_R = 22; // half the distance at which two karts touch

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function startGrid(track, player, rivals) {
  const at = (s, lane) => pointAt(track, s, lane);
  const p0 = at(40, -0.45);
  const me = { ...player, x: p0.x, y: p0.y, a: p0.a, v: 0, i: 4, off: 0, lap: 0, prog: 40, boost: 0, rainbow: 0, stars: 0, edgeCool: 0, bumpCool: 0 };
  const grid = [[120, -0.45], [120, 0.45], [40, 0.45]];
  const rs = rivals.map((r, k) => {
    const [s, lane] = grid[k];
    return { ...r, s, lane, laneT: lane, v: 0, k, ...at(s, lane), laneTimer: 2 + k };
  });
  return { me, rivals: rs, rank: rs.filter((r) => r.s > me.prog).length, steer: 0, time: 0 };
}

/** Advance the race by dt seconds; pushes what happened into `ev` (for sounds and words). */
export function step(st, track, cfg, dt, ev) {
  st.time += dt;
  stepPlayer(st, track, cfg, dt, ev);
  for (const r of st.rivals) stepRival(r, st.me, track, cfg, dt);
  bumps(st, track, ev);
  const rank = st.rivals.filter((r) => r.s > st.me.prog).length;
  if (rank !== st.rank) {
    const passed = rank < st.rank ? st.rivals.find((r) => r.s <= st.me.prog && r.s > st.me.prog - 400) : null;
    ev.push({ type: rank < st.rank ? 'pass' : 'passed', rank, who: passed });
    st.rank = rank;
  }
}

function stepPlayer(st, t, cfg, dt, ev) {
  const p = st.me;
  p.boost = Math.max(0, p.boost - dt);
  p.rainbow = Math.max(0, p.rainbow - dt);
  p.edgeCool = Math.max(0, p.edgeCool - dt);
  p.bumpCool = Math.max(0, p.bumpCool - dt);
  const top = cfg.top * (p.boost > 0 ? 1.45 : 1);
  p.v += (top - p.v) * Math.min(1, dt * (p.v > top ? 2 : 0.9));
  // steering + assist toward the road's direction a little ahead
  const ahead = t.ang[(p.i + 8) % t.N];
  let target = ahead;
  if (cfg.centre && !st.steer) target -= clamp(p.off / HW, -1, 1) * cfg.centre;
  const err = wrap(target - p.a);
  const assist = Math.abs(err) > 1.4 ? Math.max(cfg.assist, 3) : cfg.assist; // never stuck backwards
  p.a = wrap(p.a + st.steer * cfg.turn * dt + err * Math.min(1, assist * dt));
  p.x += Math.cos(p.a) * p.v * dt;
  p.y += Math.sin(p.a) * p.v * dt;
  const prevI = p.i;
  const n = nearest(t, p.x, p.y, p.i);
  p.i = n.i;
  p.off = n.off;
  // soft edge: back onto the road, nose turned inward, a little slower
  const lim = HW - 18;
  if (Math.abs(p.off) > lim) {
    const sgn = Math.sign(p.off);
    const a = t.ang[p.i];
    const push = p.off - sgn * lim;
    p.x += Math.sin(a) * push;
    p.y -= Math.cos(a) * push;
    p.off = sgn * lim;
    p.a = wrap(a - sgn * 0.22);
    // one soft slow-down per bounce; a finger kept on that side just slides along the kerb
    if (!p.edgeCool) { p.edgeCool = 1.5; p.v *= 0.8; ev.push({ type: 'edge', side: sgn }); }
    // big world: scraping along the kerb is slow, so steering matters
    p.v = Math.min(p.v, cfg.top * cfg.kerb);
  }
  // laps: crossing the start line forward (or back, if driving the wrong way)
  if (prevI > t.N * 0.75 && p.i < t.N * 0.25) { p.lap += 1; ev.push({ type: 'lap', lap: p.lap }); resetItems(t); }
  if (prevI < t.N * 0.25 && p.i > t.N * 0.75) p.lap -= 1;
  p.prog = p.lap * t.L + p.i * STEP;
  for (const it of t.items) {
    if (it.taken || (it.x - p.x) ** 2 + (it.y - p.y) ** 2 > (it.kind === 'boost' ? 44 : 36) ** 2) continue;
    it.taken = true;
    if (it.kind === 'star') { p.stars += 1; ev.push({ type: 'star', n: p.stars }); }
    if (it.kind === 'boost') { p.boost = Math.max(p.boost, 1.4); ev.push({ type: 'boost' }); }
    if (it.kind === 'gift') {
      for (const o of t.items) if (o.kind === 'gift' && Math.abs(o.s - it.s) < 5) o.taken = true;
      if (Math.random() < 0.5) { p.boost = 2.6; p.rainbow = 2.6; ev.push({ type: 'gift', what: 'turbo' }); }
      else { p.stars += 3; ev.push({ type: 'gift', what: 'stars', n: p.stars }); }
    }
  }
}

function resetItems(t) {
  for (const it of t.items) it.taken = false;
}

function stepRival(r, me, t, cfg, dt) {
  const gap = r.s - me.prog;
  let pace = cfg.rival[r.k];
  if (gap > 260) pace = Math.min(pace, cfg.ahead); // far ahead: wait for the child
  else if (gap < -450) pace = cfg.behind; // far behind: catch up
  r.v += (cfg.top * pace - r.v) * Math.min(1, dt * 0.8);
  r.s += r.v * dt;
  r.laneTimer -= dt;
  if (r.laneTimer <= 0) { r.laneTimer = 2.5 + Math.random() * 3; r.laneT = (Math.random() - 0.5) * 1.1; }
  r.lane += (r.laneT - r.lane) * Math.min(1, dt * 0.7);
  const p = pointAt(t, r.s, r.lane);
  r.x = p.x; r.y = p.y; r.a = p.a;
}

// Karts that touch slide apart: a soft "bonk", never a crash.
function bumps(st, t, ev) {
  const p = st.me;
  for (const r of st.rivals) {
    const dx = p.x - r.x;
    const dy = p.y - r.y;
    const d = Math.hypot(dx, dy);
    if (d >= KART_R * 2 || d === 0) continue;
    const push = (KART_R * 2 - d) * 0.6;
    p.x += (dx / d) * push;
    p.y += (dy / d) * push;
    r.laneT = clamp(r.lane + (p.off > r.lane * HW ? -0.5 : 0.5), -0.6, 0.6);
    p.v *= 0.97;
    if (!p.bumpCool) { p.bumpCool = 2.5; ev.push({ type: 'bump', who: r }); }
  }
}
