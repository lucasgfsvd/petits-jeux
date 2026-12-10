// ⭐ Star catching: the rocket is already in space and stars drift down past
// it (it is flying up). Carry the rocket onto a star, or touch a star and the
// rocket flies to it: the star is caught, counted aloud, and lights one of
// the empty stars at the top. When the row is full the rocket goes home
// (rocket.js lands it).
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { sparkle } from '../../core/celebrate.js';
import { numbers } from '../../data/basics.js';
import { rocketParts } from '../../data/fun-things.js';
import { funPhrase } from '../../data/phrases-fun.js';
import { makeDraggable } from '../../core/grab.js';
import { PARTS } from './build.js';

useStyle('rocket-stars', `
.rs-ship { position: absolute; translate: -50% -50%; width: clamp(92px, 13vmin, 104px); padding: 0 14px; display: flex; flex-direction: column; z-index: 4; }
.rs-ship.fly { transition: left .6s ease-in-out, top .6s ease-in-out; }
.rs-ship.away { transition: top 1.2s ease-in; top: -40% !important; }
.rs-ship svg { width: 100%; height: auto; display: block; }
.rs-flame { align-self: center; font-size: 34px; line-height: 1; rotate: 180deg; animation: rs-flicker .2s infinite alternate; }
@keyframes rs-flicker { to { scale: 1.2 .8; } }
.rs-star { position: absolute; translate: -50% -50%; width: 100px; height: 100px; display: grid; place-items: center; z-index: 3;
  font-size: clamp(54px, 9vmin, 76px); line-height: 1; filter: drop-shadow(0 0 10px #fff59d); }
.rs-star.got { transition: left .6s ease-in, top .6s ease-in, scale .6s; scale: .45; pointer-events: none; z-index: 6; }
.rs-row { position: absolute; left: 50%; top: 3%; translate: -50% 0; display: flex; gap: 6px; z-index: 5; pointer-events: none; }
.rs-slot { font-size: 40px; line-height: 1; opacity: .3; filter: grayscale(1); }
.rs-slot.full { opacity: 1; filter: none; animation: bounce .5s; }
`);

/** A column away from the rocket's (x %), so a star is not caught by itself. */
const awayFrom = (x) => { const v = 12 + Math.random() * 52; return v < x - 12 ? v : v + 24; };
const at = (el, x, y) => { el.style.left = `${x}%`; el.style.top = `${y}%`; };
const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/** Resolves with the rocket (an .rk-rocket, ready to land) once the row is full. */
export function catchStars(ctx, scene) {
  const small = ctx.game.id.startsWith('s-');
  const goal = ctx.lv(small ? [3, 4, 5] : [5, 6, 7]);
  const speed = small ? 3.5 : 5.5; // % of the height per second
  scene.classList.add('in-space');

  const flame = h('span', { class: 'rs-flame' }, '🔥');
  const ship = h('div', { class: 'rs-ship' }, ...[...rocketParts].reverse().map((p) => h('div', { html: PARTS[p.id] })), flame);
  at(ship, 50, 72);
  const slots = Array.from({ length: goal }, () => h('span', { class: 'rs-slot' }, '⭐'));
  scene.append(h('div', { class: 'rs-row' }, ...slots), ship);

  let got = 0;
  let done = false;
  const stars = []; // { el, x, y }
  const free = () => stars.filter((s) => !s.got);
  const nearest = () => {
    const c = centre(ship);
    return free().map((s) => ({ s, d: Math.hypot(centre(s.el).x - c.x, centre(s.el).y - c.y) })).sort((a, b) => a.d - b.d)[0]?.s;
  };
  const aim = () => { ctx.hintTarget = nearest()?.el || null; };

  return new Promise((resolve) => {
    function addStar(y = -6) {
      const s = { el: h('button', { class: 'rs-star' }, '⭐'), x: awayFrom(parseFloat(ship.style.left)), y };
      at(s.el, s.x, s.y);
      s.el.addEventListener('pointerdown', (e) => { // the rocket flies to the touched star
        e.preventDefault();
        if (s.got || done) return;
        sfx.tap();
        ship.classList.add('fly');
        at(ship, s.x, Math.min(88, s.y + speed * 0.6 + 6));
        setTimeout(() => { ship.classList.remove('fly'); if (!s.got && !done) take(s); }, 650);
      });
      scene.append(s.el);
      stars.push(s);
    }

    function take(s) {
      s.got = true;
      got += 1;
      const slot = slots[got - 1];
      const sr = scene.getBoundingClientRect();
      const t = slot.getBoundingClientRect();
      s.el.classList.add('got');
      at(s.el, ((t.left + t.width / 2 - sr.left) / sr.width) * 100, ((t.top + t.height / 2 - sr.top) / sr.height) * 100);
      sfx.note(440 + got * 80, 0.3);
      sparkle(ship, 6);
      ctx.say(word(numbers[got]));
      setTimeout(() => { s.el.remove(); stars.splice(stars.indexOf(s), 1); slot.classList.add('full'); }, 650);
      if (got >= goal) { finish(); return; }
      setTimeout(() => { if (!done && ctx.alive) addStar(); aim(); }, 900);
      aim();
    }

    async function finish() {
      done = true;
      ctx.how = null;
      ctx.hintTarget = null;
      await sleep(800);
      free().forEach((s) => s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }));
      sfx.fanfare();
      await ctx.say(funPhrase('starsDone'));
      ship.classList.add('away');
      await sleep(1300);
      stars.forEach((s) => s.el.remove());
      flame.remove();
      ship.className = 'rk-rocket';
      ship.removeAttribute('style');
      resolve(ship);
    }

    // carry the rocket (or tap it, then tap where it goes): stars it meets are caught
    makeDraggable(ship, { area: scene, enabled: () => !done, onDrop: () => true });

    let last = performance.now();
    function frame(t) {
      if (done || !ctx.alive || !scene.isConnected) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const r = ship.getBoundingClientRect();
      for (const s of free()) {
        s.y += speed * dt;
        if (s.y > 106) { s.y = -6; s.x = 12 + Math.random() * 76; }
        at(s.el, s.x, s.y);
        const c = centre(s.el);
        if (c.x > r.left - 10 && c.x < r.right + 10 && c.y > r.top - 10 && c.y < r.bottom + 10) take(s);
        if (done) return;
      }
      requestAnimationFrame(frame);
    }

    [14, 28, 42].forEach((y) => addStar(y));
    aim();
    ctx.how = () => { const s = nearest(); return s && { move: 'drag', from: ship, to: s.el }; };
    ctx.ask(() => funPhrase('starsAsk'), { picture: '⭐' });
    requestAnimationFrame((t) => { last = t; frame(t); });
  });
}
