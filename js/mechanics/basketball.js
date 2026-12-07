// 🏀 Basketball: flick the ball up toward the hoop. Aimed well enough, it
// swishes in (generous for small hands); otherwise it clanks off the rim and
// bounces away. Five baskets per round, counted aloud. The hoop slides at
// higher levels. opts: tol [per level: aim tolerance], move [per level: hoop sway]
import { sleep } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { sparkle, confetti } from '../core/celebrate.js';
import { sportsPhrase, sportsWords } from '../data/phrases-sports.js';
import { sports } from './sports/sounds.js';
import { buildCourt, placeBall, arc } from './basketball/court.js';

const HOME = { x: 0.5, y: 0.8 };
const RIM_Y = 0.3; // the rim's height on the court

export function round(ctx) {
  const tol = ctx.lv(ctx.opts.tol || [0.12]);
  const sway = ctx.lv(ctx.opts.move || [0]);
  const c = buildCourt();
  ctx.stage.append(c.court);
  placeBall(c.ball, HOME.x, HOME.y);
  ctx.ask(() => sportsPhrase('throwIt'));

  let baskets = 0;
  let busy = false;
  let hoopX = 0.5;
  const t0 = performance.now();
  const move = (now) => {
    if (!ctx.alive) return;
    if (!busy) {
      hoopX = 0.5 + Math.sin((now - t0) / 1600) * sway;
      c.hoop.style.left = `${hoopX * 100}%`;
    }
    requestAnimationFrame(move);
  };
  requestAnimationFrame(move);

  return new Promise((resolve) => {
    let trail = [];
    c.court.addEventListener('pointerdown', (e) => {
      if (busy) return;
      e.preventDefault();
      trail = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    });
    c.court.addEventListener('pointermove', (e) => {
      if (trail.length) trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    });
    c.court.addEventListener('pointerup', async (e) => {
      if (!trail.length || busy) return;
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      const first = trail.find((p) => p.t > trail[trail.length - 1].t - 150) || trail[0];
      const last = trail[trail.length - 1];
      trail = [];
      const dx = last.x - first.x;
      const dy = last.y - first.y;
      if (dy > -30) {
        if (Math.hypot(dx, dy) < 15 && e.target.closest('.bb-ball')) ctx.say(word(sportsWords.basketball));
        return;
      }
      busy = true;
      await shoot(dx / -dy);
      busy = false;
      if (baskets >= 5) {
        confetti(50);
        resolve();
      }
    });
  });

  async function shoot(slope) {
    const r = c.court.getBoundingClientRect();
    // where the flick points at the rim's height
    let tx = HOME.x + slope * ((HOME.y - RIM_Y) * r.height) / r.width;
    const off = tx - hoopX;
    const inIt = Math.abs(off) < tol;
    if (inIt) tx = hoopX + off * 0.3; // help it in
    sports.kick();
    await arc(c.ball, { x0: HOME.x, y0: HOME.y, x1: tx, y1: RIM_Y - 0.04, lift: 0.18, ms: 800 }, () => ctx.alive);
    if (!ctx.alive) return;
    if (inIt) {
      baskets += 1;
      sports.swish();
      c.net.classList.remove('swish');
      void c.net.offsetWidth;
      c.net.classList.add('swish');
      await arc(c.ball, { x0: tx, y0: RIM_Y - 0.04, x1: hoopX, y1: RIM_Y + 0.14, lift: 0, ms: 300, s0: 0.55, s1: 0.5 }, () => ctx.alive);
      c.score.children[baskets - 1].textContent = '🏀';
      sparkle(c.hoop, 12);
      ctx.say(sportsPhrase('basket', baskets));
    } else {
      sports.clank();
      const away = tx < hoopX ? -0.25 : 0.25;
      await arc(c.ball, { x0: tx, y0: RIM_Y - 0.04, x1: tx + away, y1: 0.85, lift: 0.06, ms: 650, s0: 0.55, s1: 0.9 }, () => ctx.alive);
      sports.bounce();
      ctx.say(sportsPhrase('rim'));
    }
    await sleep(700);
    if (!ctx.alive) return;
    placeBall(c.ball, HOME.x, HOME.y);
  }
}
