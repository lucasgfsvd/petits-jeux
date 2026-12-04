// A row of big answer cards. Resolves when the child taps the right one.
import { h } from './ui.js';
import { spokenOf } from './spoken.js';
import { phrase } from '../data/phrases.js';

// A wrong card names itself unless the mechanic says otherwise (onWrong: null).
const nameIt = (it) => { const w = spokenOf(it); return w ? phrase('itIs', w) : null; };

/**
 * @param ctx      game context
 * @param items    the cards, in display order
 * @param correct  the right item (or a predicate item => bool)
 * @param render   item => Node drawn inside the card
 * @param onWrong  item => text said after a wrong tap; default names the item ("C'est le chien !"); null = silent
 * @param after    optional item => text said after the right tap
 * @param cls      extra class for the row
 */
export function choose(ctx, { items, correct, render, onWrong = nameIt, after, cls = '' }) {
  const isRight = typeof correct === 'function' ? correct : (it) => it === correct;
  return new Promise((resolve) => {
    const row = h('div', { class: `choices n${items.length} ${cls}` });
    let done = false;
    for (const it of items) {
      const card = h('button', { class: 'card' }, render(it));
      if (isRight(it)) ctx.hintTarget = card;
      card.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done) return;
        if (isRight(it)) {
          done = true;
          if (after) await ctx.say(after(it));
          await ctx.right(card);
          resolve(it);
        } else {
          ctx.wrong(card);
          const text = onWrong ? onWrong(it) : null;
          if (text) {
            await ctx.say(text);
            if (!done) ctx.repeat();
          }
        }
      });
      row.append(card);
    }
    ctx.stage.append(row);
  });
}
