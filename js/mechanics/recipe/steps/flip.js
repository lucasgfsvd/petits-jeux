// Flip: the pancake cooks in the pan (bubbles, sizzle); when the pan glows,
// touch it — the pancake flies up, turns over and lands golden, then slides
// onto the plate. Big world: two pancakes.
import { h, sleep, flash } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { makeDraggable } from '../../../core/grab.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { put, bit, centre, finished } from '../../chores/kit.js';
import { vessel } from '../vessels.js';
import { dishLook } from '../looks.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-flip', `
.rc-cake { position: absolute; left: 14%; top: 14%; width: 72%; height: 72%; border-radius: 50%; background: var(--mix, #f6e0a4);
  transition: background 1.5s; }
.rc-cake.golden { background: radial-gradient(#f9d98a, #d9973f); }
.rc-pan.ready { animation: hint 1.1s ease-in-out infinite; border-radius: 50%; }
.rc-fire { font-size: 8vmin; letter-spacing: -2vmin; }
`);

export default async function flip({ ctx, room, rc, amt, step }) {
  const pan = vessel('pan');
  const panEl = put(room, pan.el, 36, 52);
  put(room, '🔥🔥🔥', 36, 90, { cls: 'rc-fire' });
  const plate = put(room, dishLook('pancakes', { pancakes: 0 }).el, 80, 60);
  plate.firstChild.replaceChildren(); // an empty plate: the pancakes stack up on it
  const n = amt(step.n);
  let made = 0;
  let ready = false;
  let cake = null;
  let lastWait = 0;
  const end = finished();

  const cook = async () => {
    cake = h('div', { class: 'rc-cake', style: { '--mix': rc.dish.mix || '#f6e0a4' } });
    pan.el.append(cake);
    ready = false;
    ctx.hintTarget = null;
    recipeSfx.sizzle(2.2);
    for (let i = 0; i < 6 && ctx.alive; i++) {
      const c = centre(cake);
      bit(room, '○', { x: c.x + (Math.random() - 0.5) * 80, y: c.y + (Math.random() - 0.5) * 80 }, { dy: -6, ms: 500, size: 3 });
      await sleep(350);
    }
    if (!ctx.alive) return;
    ready = true;
    pan.el.classList.add('ready');
    ctx.hintTarget = panEl;
  };

  makeDraggable(panEl, {
    mode: 'none',
    lift: false,
    enabled: () => ctx.alive && made < n,
    onTap: async () => {
      if (!ready) {
        flash(pan.el, 'wiggle');
        recipeSfx.sizzle(0.5);
        if (Date.now() - lastWait > 2500) { lastWait = Date.now(); ctx.say(recipePhrase('wait')); }
        return;
      }
      ready = false;
      pan.el.classList.remove('ready');
      ctx.hintTarget = null;
      recipeSfx.flip();
      cake.animate([{ transform: 'none' }, { transform: 'translateY(-34vmin) rotateX(180deg)', offset: 0.5 }, { transform: 'rotateX(360deg)' }],
        { duration: 800, easing: 'ease-in-out' });
      await sleep(400);
      cake.classList.add('golden');
      ctx.say(recipePhrase('flipped'));
      await sleep(900);
      sparkle(pan.el, 8);
      cake.remove();
      made += 1;
      const stack = plate.firstChild;
      stack.append(h('i', { style: { bottom: `${(made - 1) * 4}vmin` } }));
      recipeSfx.plop();
      if (made < n) { cook(); return; }
      rc.dish.pancakes = Math.max(3, made + 1);
      await sleep(400);
      end.resolve();
    },
  });

  ctx.how = () => (ready ? { move: 'tap', from: panEl } : null);
  ctx.say(recipePhrase('flipWait'));
  await cook();
  ctx.ask(() => recipePhrase('flip'), { picture: '🍳' });
  await end.p;
}
