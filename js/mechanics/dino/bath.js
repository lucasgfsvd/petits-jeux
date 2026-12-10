// 🧽 Bath time: a dinosaur stands in its tub, covered in mud splats. Carry
// the sponge over a splat (or touch a splat: the sponge goes there) and it
// scrubs it away in bubbles, counted aloud. All clean: a shower of water, the
// dinosaur shines, roars and thanks you. Tap the dinosaur to hear its name.
import { h, sleep, pickOne, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { numbers } from '../../data/basics.js';
import { dinosaurs } from '../../data/fun-things.js';
import { dinoPhrase } from '../../data/phrases-dino.js';
import { funny } from '../sports/funny.js';
import { dinoPicture } from './draw.js';
import { roar } from './roar.js';
import { dinoSurprise } from './surprise.js';

useStyle('dino-bath', `
.db-site { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: repeating-linear-gradient(90deg, #e1f5fe 0 60px, #b3e5fc 60px 120px) top/100% 62% no-repeat, #9ccc65; }
.db-tub { position: absolute; left: 50%; bottom: 5%; translate: -50% 0; width: 64%; height: 30%; border-radius: 0 0 50% 50% / 0 0 70% 70%; z-index: 3;
  background: linear-gradient(rgba(129,212,250,.92), #29b6f6); border: 7px solid #fff; box-shadow: 0 8px 0 #90a4ae; pointer-events: none; }
.db-dino { position: absolute; left: 50%; top: 54%; translate: -50% -50%; width: 44%; display: grid; place-items: center; z-index: 2; }
.db-body { position: relative; width: fit-content; }
.db-body:has(.svg) { width: 100%; }
.db-dino .dino-pic.emo { font-size: min(30vw, 46vh); }
.db-dino.shine { filter: drop-shadow(0 0 22px #fff59d); }
.db-mud { position: absolute; translate: -50% -50%; width: 92px; height: 92px; padding: 0; border: 0; background: transparent; box-shadow: none; z-index: 2; }
.db-mud::before { content: ''; position: absolute; inset: 12px; border-radius: 46% 54% 40% 60% / 55% 42% 58% 45%;
  background: radial-gradient(circle at 34% 32%, #a1887f 0 14%, #6d4c41 15%); box-shadow: inset 0 -6px 0 rgba(0,0,0,.22); transition: opacity .5s, scale .5s; }
.db-mud.rub::before { scale: .8; opacity: .65; }
.db-mud.clean { pointer-events: none; }
.db-mud.clean::before { opacity: 0; scale: 1.5; }
.db-sponge { position: absolute; translate: -50% -50%; width: 112px; height: 112px; display: grid; place-items: center; z-index: 5;
  font-size: clamp(64px, 11vmin, 84px); line-height: 1; }
.db-sponge.fly { transition: left .5s ease-in-out, top .5s ease-in-out; }
.db-fx { position: absolute; translate: -50% -50%; font-size: 40px; line-height: 1; pointer-events: none; z-index: 6; animation: db-rise 1s ease-out forwards; }
@keyframes db-rise { to { transform: translateY(-90px) scale(1.5); opacity: 0; } }
.db-fx.drop { animation: db-fall 1.1s ease-in forwards; }
@keyframes db-fall { from { transform: translateY(-240px); } to { transform: translateY(60px); opacity: 0; } }
`);

// on the body, above the water line of the tub (% of the picture)
const SPOTS = [[24, 36], [50, 36], [76, 36], [37, 60], [63, 60]];
const RUBS = 3; // strokes of the sponge over a splat

export function bath(ctx) {
  const dino = pickOne(dinosaurs.filter((d) => d !== ctx.last));
  ctx.last = dino;
  const n = ctx.lv([3, 4, 5]);
  const muds = shuffle(SPOTS).slice(0, n).map(([x, y]) => ({ el: h('button', { class: 'db-mud', style: { left: `${x}%`, top: `${y}%` } }), rub: 0 }));
  // the splats sit beside the picture (not in it), so touching one never says its name
  const body = h('div', { class: 'db-body' }, speakable(dinoPicture(dino), () => word(dino)), ...muds.map((m) => m.el));
  const pic = h('div', { class: 'db-dino' }, body);
  const sponge = h('div', { class: 'db-sponge', style: { left: '11%', top: '74%' } }, '🧽');
  const site = h('div', { class: 'db-site' }, pic, h('div', { class: 'db-tub' }), sponge);
  ctx.stage.append(site);

  let cleaned = 0;
  const dirty = () => muds.filter((m) => m.rub < RUBS);
  const aim = () => { ctx.hintTarget = dirty()[0]?.el || null; };

  const fx = (pt, e, cls = '') => {
    const s = site.getBoundingClientRect();
    const el = h('span', { class: `db-fx ${cls}`, style: { left: `${pt.x - s.left}px`, top: `${pt.y - s.top}px` } }, e);
    site.append(el);
    setTimeout(() => el.remove(), 1200);
  };
  const middle = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  return new Promise((resolve) => {
    function scrub(m, strokes) {
      if (m.rub >= RUBS) return;
      m.rub = Math.min(RUBS, m.rub + strokes);
      fx(middle(m.el), '🫧');
      if (m.rub < RUBS) { m.el.classList.add('rub'); sfx.tap(); return; }
      m.el.classList.add('clean');
      sfx.pop();
      fx({ x: middle(m.el).x + 30, y: middle(m.el).y }, '🫧');
      cleaned += 1;
      ctx.say(word(numbers[cleaned]));
      aim();
      if (cleaned === muds.length) finish();
    }

    // carried: every move over a splat is a stroke; let go (or tap-to-carry) on one: it is clean
    let moves = 0;
    makeDraggable(sponge, {
      area: site,
      enabled: () => cleaned < muds.length,
      onMove: (el, pt) => { if (++moves % 3 === 0) for (const m of dirty()) if (hits(pt, m.el, 6)) scrub(m, 1); },
      onDrop: (pt) => { for (const m of dirty()) if (hits(pt, m.el, 6)) scrub(m, RUBS); return true; },
    });
    // a touched splat: the sponge goes there and scrubs it
    for (const m of muds) {
      m.el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (m.rub >= RUBS || sponge.classList.contains('fly')) return;
        const s = site.getBoundingClientRect();
        const c = middle(m.el);
        sponge.classList.add('fly');
        sponge.style.left = `${((c.x - s.left) / s.width) * 100}%`;
        sponge.style.top = `${((c.y - s.top) / s.height) * 100}%`;
        setTimeout(() => { sponge.classList.remove('fly'); scrub(m, RUBS); }, 520);
      });
    }

    async function finish() {
      ctx.how = null;
      await sleep(500);
      const r = pic.getBoundingClientRect();
      for (let i = 0; i < 8; i++) setTimeout(() => fx({ x: r.left + r.width * (0.15 + 0.1 * i), y: r.top + r.height * 0.3 }, '💧', 'drop'), i * 90);
      funny.whoosh();
      await sleep(1100);
      pic.classList.add('shine');
      sparkle(pic, 14);
      confetti(24);
      roar(dino.roar);
      await ctx.say(dinoPhrase('bathDone', word(dino)));
      if (!ctx.alive) return;
      await dinoSurprise(ctx, site, pic, 0.35, dino.id === 'ptero' ? ['sneeze'] : ['sneeze', 'ptero']);
      await ctx.right(null);
      resolve();
    }

    aim();
    ctx.how = () => { const m = dirty()[0]; return m && { move: 'drag', from: sponge, to: m.el }; };
    ctx.ask(() => dinoPhrase('bathAsk'), { picture: '🧽' });
  });
}
