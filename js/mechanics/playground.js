// Toy: the farm or the zoo (opts.scene). Drag the animals anywhere; tap one
// and it says its cry and its name ("Le chat fait miaou !").
import { h } from '../core/ui.js';
import { addRoamer } from '../core/roam.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { lang, word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { toyPhrase } from '../data/phrases-toys.js';
import { scenes } from '../data/playground.js';

useStyle('playground', `
.pg-scene { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); }
.pg-pond { position: absolute; border-radius: 50%; background: radial-gradient(#81d4fa, #29b6f6); box-shadow: inset 0 -8px 0 rgba(0,0,0,.08); }
.pg-deco { position: absolute; font-size: clamp(34px, 6.5vmin, 64px); transform: translate(-50%, -50%); pointer-events: none; }
`);

export function round(ctx) {
  const s = scenes[ctx.opts.scene] || scenes.farm;
  const p = s.pond;
  const scene = h('div', {
    class: 'pg-scene',
    style: { background: `linear-gradient(${s.sky} 0 20%, ${s.ground} 20%)` },
  },
  h('div', { class: 'pg-pond', style: { left: `${p.left}%`, top: `${p.top}%`, width: `${p.w}%`, height: `${p.h}%` } }),
  ...s.decor.map(([e, x, y]) => h('span', { class: 'pg-deco', style: { left: `${x}%`, top: `${y}%` } }, e)));
  ctx.stage.append(scene);

  for (const a of s.animals) {
    const w = a.word;
    addRoamer(scene, {
      e: a.e, x: a.x, y: a.y, flips: a.left,
      onTap: () => {
        sfx.pop();
        const cry = w.snd?.[lang()];
        ctx.say(cry ? toyPhrase('animalSays', word(w), cry) : phrase('itIs', word(w)));
      },
    });
  }

  ctx.ask(() => toyPhrase(ctx.opts.scene === 'zoo' ? 'zoo' : 'farm'));
  return new Promise(() => {});
}
