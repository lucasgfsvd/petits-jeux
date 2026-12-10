// Toy: the bookshelf. Story covers for this world (opts.world); touching one
// says its title and opens it. 📚 in the story comes back here. The shelf
// scrolls (a cover opens on click, so a scrolling finger never opens one).
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { lang } from '../core/i18n.js';
import { storyPhrase } from '../data/phrases-stories.js';
import { storiesFor } from '../data/stories/index.js';
import { playStory } from './story/player.js';

useStyle('stories', `
.st-shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; width: 100%; max-width: 900px;
  min-height: 0; max-height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; align-content: start; padding: 4px 8px 16px; }
.st-cover { background: #fff; border-radius: 28px; box-shadow: var(--shadow); padding: 18px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.st-cover .ic { font-size: 96px; line-height: 1; }
.st-cover .tt { font-size: 22px; font-weight: 800; text-align: center; }
.st-cover.press { transform: scale(.96); }
`);

export async function round(ctx) {
  for (;;) {
    const story = await pick(ctx);
    if (!ctx.alive) return;
    await playStory(ctx, story);
    if (!ctx.alive) return;
  }
}

function pick(ctx) {
  return new Promise((resolve) => {
    const covers = storiesFor(ctx.opts.world).map((s) => {
      const b = h('button', { class: 'st-cover' }, h('span', { class: 'ic' }, s.cover), h('span', { class: 'tt' }, s.title[lang()]));
      // pressed look at once (a touch always answers), opening on click
      b.addEventListener('pointerdown', () => b.classList.add('press'));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, () => b.classList.remove('press')));
      b.addEventListener('click', () => {
        ctx.intro = ctx.say(s.title[lang()]); // the first page waits for the title
        resolve(s);
      });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'st-shelf' }, ...covers));
    ctx.ask(() => storyPhrase('pickStory'));
  });
}
