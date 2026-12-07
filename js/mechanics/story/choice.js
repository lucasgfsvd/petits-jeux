// A choice page: the backdrop and its props, plus two (or three) big
// pictures. Touching one says its word, then onPick(k) turns the page into
// that option's branch. The option already picked (coming back with ◀) glows.
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { lang } from '../../core/i18n.js';
import { drawScene } from './scene.js';

useStyle('story-choice', `
.st-opt { position: absolute; top: 52%; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center;
  background: rgba(255,255,255,.88); border-radius: 36px; box-shadow: var(--shadow); padding: 10px 22px 8px; border: 6px solid transparent; }
.st-opt .em { font-size: clamp(80px, 19vmin, 170px); line-height: 1.05; }
.st-opt .cap { font-size: clamp(18px, 2.8vmin, 26px); font-weight: 800; }
.st-opt.hop .em { animation: st-hop .6s; }
.st-opt.on { border-color: #ffb300; transform: translate(-50%, -50%) scale(1.06); }
`);

export function drawChoice(ctx, page, chosen, onPick) {
  const { el, props } = drawScene(ctx, page);
  const n = page.options.length;
  let busy = false;
  const opts = page.options.map((o, k) => {
    const b = h('button', { class: `st-opt${chosen === k ? ' on' : ''}`, style: { left: `${(100 * (k + 1)) / (n + 1)}%` } },
      h('span', { class: 'em' }, o.e), h('span', { class: 'cap' }, o.word[lang()]));
    b.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      sfx.pop();
      opts.forEach((x) => x.classList.toggle('on', x === b));
      flash(b, 'hop', 900);
      await ctx.say(o.word[lang()]);
      onPick(k);
    });
    el.append(b);
    return b;
  });
  return { el, props: [...props, ...opts] };
}
