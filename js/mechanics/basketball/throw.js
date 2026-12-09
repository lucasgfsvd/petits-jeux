// The throwing game every basketball mode shares, with real physics: grab the
// ball, aim (a dotted path shows where it goes, gold when it goes in), let
// go. Push it toward the hoop or pull it back like a slingshot; the longer
// the gesture, the stronger the throw. The ball can bounce off the rim and
// still drop in; a soft pull toward the hoop helps small hands (opts tol).
// Each ball starts somewhere new, and the next one is ready at once.
// Hooks: goal, tol, accept(hoop) (e.g. the hippo's mouth is open),
// onIn(hoop, n), onOut(hoop), nextBall() (sets up the next thing), kinds (surprises).
// A tap anywhere throws too (at the nearest hoop): touching the ball is playing, never naming.
import { sleep, randInt } from '../../core/ui.js';
import { makeDraggable } from '../../core/grab.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { sports } from '../sports/sounds.js';
import { placeBall } from './court.js';
import { surprise, afterShot } from './surprise.js';
import { G, launch, aimLayer, preview, rimHalf, assist } from './aim.js';

export const HOME = { x: 0.5, y: 0.8 };
const FLOOR = 0.93;

export function playThrows(ctx, c, { goal = 5, tol = 0.12, accept, onIn, onOut, nextBall, kinds } = {}) {
  const state = { busy: false, baskets: 0 };
  const small = tol >= 0.14; // generous: whole path shown, strong help
  const aim = aimLayer(c.court);
  let start = { ...HOME };
  nextBall?.(); // e.g. the hippo's next fruit
  let fx = {};
  let flying = false;
  let lastSay = Promise.resolve();
  const size = () => c.court.getBoundingClientRect();
  const home = () => {
    const spread = small ? 0.12 : 0.3;
    start = { x: 0.5 + (randInt(-10, 10) / 10) * spread, y: HOME.y };
    placeBall(c.ball, start.x, start.y);
    if (c.me) c.me.style.left = `${(start.x < 0.5 ? start.x + 0.14 : start.x - 0.14) * 100}%`;
  };
  home();

  const done = new Promise((resolve) => {
    let from = null;
    let v = null;
    makeDraggable(c.court, {
      mode: 'none',
      enabled: () => !flying && ctx.alive,
      onPick: () => { from = c.court._down; v = null; },
      onMove: (_, p) => {
        if (!from) return;
        const r = size();
        v = launch(p.x - from.x, p.y - from.y, r.height);
        if (!v) { aim.hide(); return; }
        const x0 = start.x * r.width;
        const y0 = start.y * r.height;
        v = small ? assist(v, x0, y0, c.hoops, r.width, r.height, tol * 1.3, 0.18) : assist(v, x0, y0, c.hoops, r.width, r.height, tol * 0.6, 0);
        const pv = preview(x0, y0, v, r.height, c.hoops, r.width, small ? 16 : 9);
        aim.show(pv.pts, pv.good);
      },
      onTap: () => { // a tap is a throw too: straight at the nearest hoop, a little wobbly
        from = null;
        const r = size();
        const x0 = start.x * r.width;
        const y0 = start.y * r.height;
        const hp = c.hoops.reduce((a, b) => (Math.abs(b.x - start.x) < Math.abs(a.x - start.x) ? b : a));
        const aimed = assist({ vx: 0, vy: -0.01 }, x0, y0, [hp], r.width, r.height, 1, 1);
        const wobble = (Math.random() - 0.5) * (small ? 0.04 : 0.18);
        throwNow({ vx: aimed.vx + wobble, vy: aimed.vy });
      },
      onDrop: () => {
        aim.hide();
        from = null;
        if (!v) return true;
        const go = v;
        v = null;
        throwNow(go);
        return true;
      },
    });
    async function throwNow(go) {
      if (flying) return;
      flying = state.busy = true; // state.busy: a moving hoop waits (sway.js)
      await fly(go);
      if (!ctx.alive) return;
      if (state.baskets >= goal) { await lastSay; confetti(50); resolve(); return; }
      fx = await surprise(ctx, c, 0.15, kinds);
      nextBall?.();
      home();
      flying = state.busy = false;
    }
    // where the finger came down (makeDraggable reports only the pick)
    c.court.addEventListener('pointerdown', (e) => { c.court._down = { x: e.clientX, y: e.clientY }; }, true);
  });
  return { state, done };

  /** One throw: flies until it drops in, or comes to rest / leaves the court. */
  async function fly(v0) {
    const r = size();
    const W = r.width;
    const H = r.height;
    const ballR = c.ball.getBoundingClientRect().width * 0.42;
    let x = start.x * W;
    let y = start.y * H;
    let vx = v0.vx * H;
    let vy = v0.vy * H;
    let scored = null;
    let rimHit = false;
    let clankCool = 0;
    let bounces = 0;
    let missAt = 0;
    sports.kick();
    c.me?.animate([{ translate: '0 0' }, { translate: '0 -18%' }, { translate: '0 0' }], { duration: 400 });
    let last = performance.now();
    const t0 = last;
    await new Promise((end) => {
      const frame = (now) => {
        if (!ctx.alive) { end(); return; }
        const dt = Math.min(0.033, (now - last) / 1000);
        last = now;
        clankCool -= dt;
        const py = y;
        // small hands: a gentle pull toward the nearest opening while dropping
        if (!scored && vy > 0) {
          for (const hp of c.hoops) {
            const cx = hp.x * W;
            const ry = hp.rimY * H;
            if (y > ry - 4 * ballR && y < ry && Math.abs(x - cx) < rimHalf(hp) * W + 2 * ballR) vx += (cx - x) * tol * 150 * dt;
          }
        }
        x += vx * dt;
        y += vy * dt + 0.5 * G * H * dt * dt; // exact, so the flight matches the aiming dots
        vy += G * H * dt;
        const k = Math.max(0.5, 1 - 0.5 * (start.y * H - y) / (start.y * H - c.hoops[0].rimY * H));
        const rr = ballR * k;
        if (!scored) {
          for (const hp of c.hoops) {
            const cx = hp.x * W;
            const ry = hp.rimY * H;
            const half = rimHalf(hp) * W;
            if (py < ry && y >= ry && vy > 0 && Math.abs(x - cx) < half - rr * 0.5) {
              if (!accept || accept(hp)) { scored = hp; vx *= 0.2; break; }
              vy = -Math.abs(vy) * 0.5; // closed (hippo): bounces off
              bump();
            }
            // the two ends of the rim; a rising ball passes in front of it
            if (vy > 0) for (const ex of [cx - half, cx + half]) {
              const dx = x - ex;
              const dy = y - ry;
              const d = Math.hypot(dx, dy);
              if (d < rr + 4 && d > 0) {
                const nx = dx / d;
                const ny = dy / d;
                const dot = vx * nx + vy * ny;
                if (dot < 0) { vx -= 1.6 * dot * nx; vy -= 1.6 * dot * ny; }
                x = ex + nx * (rr + 4);
                y = ry + ny * (rr + 4);
                rimHit = true;
                bump();
              }
            }
          }
        }
        if (x < rr) { x = rr; vx = Math.abs(vx) * 0.6; }
        if (x > W - rr) { x = W - rr; vx = -Math.abs(vx) * 0.6; }
        if (y > FLOOR * H && vy > 0) {
          y = FLOOR * H;
          vy = -vy * 0.45;
          vx *= 0.8;
          bounces += 1;
          sports.bounce();
        }
        placeBall(c.ball, x / W, y / H, k, (now - t0) * 0.5);
        const through = scored && y > scored.rimY * H + 0.12 * H;
        if (bounces && !scored && !missAt) missAt = now; // a miss: one bounce, then the next ball
        const still = missAt && now - missAt > 450;
        if (through || still || now - t0 > 6000) { end(); return; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    function bump() { if (clankCool <= 0) { sports.clank(); clankCool = 0.25; } }
    if (!ctx.alive) return;
    if (scored) {
      state.baskets += 1;
      sports.swish();
      scored.net.classList.remove('swish');
      void scored.net.offsetWidth;
      scored.net.classList.add('swish');
      c.score.children[state.baskets - 1].textContent = fx.melon ? '🍉' : c.ballEmoji;
      sparkle(scored.el, 12);
      await afterShot(ctx, c, fx);
      lastSay = onIn ? onIn(scored, state.baskets) : ctx.say(sportsPhrase('basket', state.baskets));
    } else {
      await afterShot(ctx, c, fx);
      lastSay = onOut ? onOut(c.hoops[0], rimHit) : (rimHit ? ctx.say(sportsPhrase('rim')) : Promise.resolve());
    }
    fx = {};
    c.ball.textContent = c.ballEmoji;
    await sleep(250);
  }
}
