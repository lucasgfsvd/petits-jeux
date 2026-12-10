// 🦴 Fossil dig: rub the sand away with a finger. Bones and treasures say
// what they are; when the fossil is uncovered the bones jump onto it, it comes
// to life in colour, roars, says its name and walks. Tap it to roar again.
import { h, sleep, shuffle, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { dinosaurs, buried } from '../../data/fun-things.js';
import { funPhrase } from '../../data/phrases-fun.js';
import { dinoPicture } from './draw.js';
import { makeSand } from './dig.js';
import { roar } from './roar.js';
import { dinoSurprise } from './surprise.js';

useStyle('dino', `
.dino-site { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: repeating-linear-gradient(180deg, #8d6e63 0 22%, #a1887f 22% 40%, #795548 40% 62%, #a1887f 62% 100%); }
.dino-sand { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; z-index: 3; }
.dino-fossil { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 46%; display: grid; place-items: center;
  filter: grayscale(1) sepia(.55) brightness(1.15) contrast(.75); opacity: .85; transition: filter 1.2s, opacity 1.2s; }
.dino-fossil.alive { filter: none; opacity: 1; }
.dino-item { position: absolute; translate: -50% -50%; font-size: clamp(44px, 8vmin, 72px); line-height: 1; transition: transform .8s, opacity .8s; }
.dino-item.found { animation: hint .8s 2; }
.dino-walk { animation: dino-walk 3.2s ease-in-out; }
@keyframes dino-walk { 0% { translate: 0 0; } 20% { translate: -30% -4%; } 40% { translate: -30% 0; } 60% { translate: 30% -4%; } 80% { translate: 30% 0; } 100% { translate: 0 0; } }
`);

const SPOTS = [[16, 22], [84, 24], [14, 78], [86, 80], [50, 88], [30, 12]];

export function digFossil(ctx) {
  return new Promise((resolve) => {
    const dino = ctx.last && dinosaurs.length > 1 ? pickOne(dinosaurs.filter((d) => d !== ctx.last)) : pickOne(dinosaurs);
    ctx.last = dino;
    const fossil = h('div', { class: 'dino-fossil' }, dinoPicture(dino));
    const extras = [buried[0], buried[0], pickOne(buried.slice(1))];
    const spots = shuffle(SPOTS);
    const items = extras.map((it, i) => ({
      it,
      el: h('div', { class: 'dino-item', style: { left: `${spots[i][0]}%`, top: `${spots[i][1]}%` } }, it.e),
      found: false,
    }));
    const site = h('div', { class: 'dino-site' }, fossil, ...items.map((x) => x.el));
    ctx.stage.append(site);

    let finished = false;
    let checking = false;
    const sand = makeSand(site, { onScratch: check });
    sand.peek(items[0].el);

    function check() {
      if (checking || finished) return;
      checking = true;
      requestAnimationFrame(() => {
        checking = false;
        for (const x of items) {
          if (!x.found && sand.cleared(x.el) > 0.5) {
            x.found = true;
            x.el.classList.add('found');
            sfx.good();
            sparkle(x.el);
            ctx.say(funPhrase('found', word(x.it)));
          }
        }
        if (sand.cleared(fossil) > 0.5) finish();
      });
    }

    async function finish() {
      finished = true;
      sand.done();
      await sleep(700);
      const f = fossil.getBoundingClientRect();
      for (const x of items) { // the bones fly onto the skeleton
        const r = x.el.getBoundingClientRect();
        x.el.style.transform = `translate(${f.left + f.width / 2 - r.left - r.width / 2}px, ${f.top + f.height / 2 - r.top - r.height / 2}px) scale(.3)`;
        x.el.style.opacity = '0';
      }
      sfx.flip();
      await sleep(800);
      fossil.classList.add('alive');
      roar(dino.roar);
      confetti(24);
      await sleep(600);
      await ctx.say(funPhrase('dinoIs', word(dino)));
      fossil.classList.add('dino-walk');
      fossil.addEventListener('pointerdown', () => { roar(dino.roar); ctx.say(word(dino)); });
      await sleep(3300);
      fossil.classList.remove('dino-walk');
      await dinoSurprise(ctx, site, fossil, 0.4);
      await ctx.right(fossil);
      resolve();
    }

    ctx.ask(() => funPhrase('dig'));
    // the showing hand rubs the sand away
    ctx.how = () => {
      const r = fossil.getBoundingClientRect();
      const at = (fx, fy) => ({ x: r.left + r.width * fx, y: r.top + r.height * fy });
      return { move: 'swipe', points: [at(0.2, 0.3), at(0.8, 0.4), at(0.2, 0.55), at(0.8, 0.7)] };
    };
  });
}
