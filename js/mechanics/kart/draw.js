// One frame of the race, seen from above. The camera sits behind the child's
// kart and turns with it, so "up" is always "forward" and the next curve is
// visible well ahead. Per frame: one ground fill, culled speckles and
// scenery sprites, three strokes of one Path2D for the road, culled items,
// four karts. No DOM work.
import { HW } from './track.js';
import { drawUpright, drawKart, drawStartLine, drawPad } from './sprites.js';

/** Follow the kart smoothly (turning the view too fast makes little heads spin). */
export function moveCamera(cam, me, dt) {
  if (!cam.ready) { Object.assign(cam, { x: me.x, y: me.y, a: me.a, ready: true }); return; }
  const k = Math.min(1, dt * 8);
  cam.x += (me.x - cam.x) * k;
  cam.y += (me.y - cam.y) * k;
  cam.a += Math.atan2(Math.sin(me.a - cam.a), Math.cos(me.a - cam.a)) * Math.min(1, dt * 2.6);
}

export function render(g, view, track, st, cam, time) {
  const { w: W, h: H, dpr } = view;
  const th = track.theme;
  const s = H / 480; // ~360 world units visible ahead of the kart
  const rot = -Math.PI / 2 - cam.a;
  const up = -rot;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = th.ground;
  g.fillRect(0, 0, W, H);
  g.translate(W / 2, H * 0.74);
  g.rotate(rot);
  g.scale(s, s);
  g.translate(-cam.x, -cam.y);
  // what can be seen: a circle around a point ahead of the kart
  const ahead = (H * 0.24) / s;
  const vx = cam.x + Math.cos(cam.a) * ahead;
  const vy = cam.y + Math.sin(cam.a) * ahead;
  const R = Math.hypot(W, H) / s / 1.6;
  const seen = (x, y, pad = 0) => (x - vx) ** 2 + (y - vy) ** 2 < (R + pad) ** 2;

  g.fillStyle = th.dots;
  for (const d of track.dots) if (seen(d.x, d.y)) g.fillRect(d.x, d.y, d.r, d.r);
  for (const o of track.scenery) if (seen(o.x, o.y, 80)) drawUpright(g, o.e, o.x, o.y, o.size, up);

  // the road: striped kerbs, the surface, a dashed middle line
  g.lineJoin = 'round';
  g.lineWidth = HW * 2 + 26;
  g.strokeStyle = th.kerbA;
  g.stroke(track.path);
  g.setLineDash([34, 34]);
  g.strokeStyle = th.kerbB;
  g.stroke(track.path);
  g.setLineDash([]);
  g.lineWidth = HW * 2;
  g.strokeStyle = th.road;
  g.stroke(track.path);
  g.setLineDash([36, 44]);
  g.lineWidth = 5;
  g.strokeStyle = th.line;
  g.globalAlpha = 0.7;
  g.stroke(track.path);
  g.globalAlpha = 1;
  g.setLineDash([]);
  drawStartLine(g, track.xs[0], track.ys[0], track.ang[0], HW);

  const bob = Math.sin(time * 5) * 4;
  for (const it of track.items) {
    if (it.taken || !seen(it.x, it.y, 40)) continue;
    if (it.kind === 'boost') drawPad(g, it.x, it.y, it.a, time);
    else drawUpright(g, it.kind === 'star' ? '⭐' : '🎁', it.x, it.y + (it.kind === 'star' ? bob : 0), it.kind === 'star' ? 44 : 50, up);
  }
  for (const r of st.rivals) if (seen(r.x, r.y, 60)) drawKart(g, r, up, time);
  drawKart(g, st.me, up, time, st.me.rainbow);
}
