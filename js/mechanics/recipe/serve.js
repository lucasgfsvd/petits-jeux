// The end of a recipe: the finished dish on a plate and a hungry animal.
// Tap the plate (or carry it over): the animal eats it, munch munch, and loves it.
import { h, sleep, pickOne, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { draggable } from '../../core/drag.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { recipePhrase } from '../../data/phrases-recipe.js';
import { tasters } from '../../data/recipes.js';
import { put, finished } from '../chores/kit.js';
import { recipeSfx } from './sounds.js';

useStyle('recipe-serve', `
.rc-plate { width: 34vmin; height: 34vmin; border-radius: 50%; display: grid; place-items: center; font-size: 22vmin; line-height: 1;
  background: radial-gradient(#fff 0 58%, #e3f2fd 59% 66%, #fff 67%); box-shadow: 0 6px 0 rgba(0,0,0,.12), var(--shadow); }
.rc-taster { font-size: clamp(90px, 24vmin, 200px); line-height: 1; }
.rc-taster.chomp { animation: k-chomp .3s 3; }
@keyframes k-chomp { 50% { transform: scale(1.15) rotate(-6deg); } }
`);

export async function serve(ctx, room, recipe) {
  room.replaceChildren();
  const who = put(room, speakable(h('div', { class: 'rc-taster' }, pickOne(tasters)), () => recipePhrase('yum')), 76, 55);
  const plate = put(room, h('div', { class: 'rc-plate', 'data-tap': '' }, recipe.e), 30, 55);
  sparkle(plate, 16);
  recipeSfx.tada();
  const end = finished();
  let eaten = false;

  const eat = async () => {
    if (eaten) return true;
    eaten = true;
    plate.classList.add('done');
    ctx.hintTarget = null;
    const a = plate.getBoundingClientRect();
    const b = who.getBoundingClientRect();
    plate.animate([{ translate: '0 0' }, { translate: `${b.left - a.left - a.width * 0.4}px ${b.top - a.top + b.height * 0.3}px`, scale: '.6' }],
      { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
    await sleep(750);
    for (let i = 0; i < 3 && ctx.alive; i++) {
      recipeSfx.munch();
      flash(who.firstChild, 'chomp', 900);
      plate.firstChild.style.opacity = String(1 - (i + 1) * 0.33);
      await sleep(550);
    }
    sparkle(who, 14);
    await ctx.say(recipePhrase('yum'));
    end.resolve();
    return true;
  };

  draggable(plate, { onTap: eat, onDrop: eat });
  ctx.hintTarget = plate;
  ctx.how = () => (eaten ? null : { move: 'drag', from: plate, to: who });
  ctx.ask(() => recipePhrase('ready', word(recipe)), { picture: recipe.e });
  await end.p;
}
