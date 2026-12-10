// Toy: tap an animal, it says its name and its sound ("Le chat fait miaou !").
// opts.pool: animals with a `snd` {fr, ja}.
import { h, sample, flash } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { lang, word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { toyPhrase } from '../data/phrases-toys.js';

useStyle('sounds', `
.snd-grid {
  flex: 1; align-self: stretch; display: grid; gap: 10px;
  grid-template-columns: repeat(4, 1fr); grid-auto-rows: 1fr; align-content: stretch; /* the cards fill the screen: no dead space */
}
.snd-card {
  background: #fff; border-radius: 26px; box-shadow: var(--shadow);
  font-size: clamp(64px, 12vmin, 110px); line-height: 1; padding: 0;
}
`);

const SHOWN = 12;

export function round(ctx) {
  const animals = sample(ctx.pool().filter((a) => a.snd), SHOWN);
  const cards = animals.map((a) => {
    const c = h('button', { class: 'snd-card' }, a.e);
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.tap();
      flash(c, 'bounce', 500);
      ctx.say(toyPhrase('animalSays', word(a), a.snd[lang()]));
    });
    return c;
  });
  ctx.stage.append(h('div', { class: 'snd-grid' }, ...cards));
  ctx.ask(() => phrase('touchAnimals'));
  return new Promise(() => {});
}
