// "Qu'est-ce qui commence par B ?" — tap the picture whose word starts with
// the letter (French) or the kana (Japanese).
// opts: pool, n [per level]
import { h, pickOne, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { lang, bare, word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';

/** First letter (A–Z, accents dropped) or first hiragana; null when unusable. */
function initial(item) {
  if (lang() === 'ja') {
    const c = item.ja[0];
    return /[ぁ-ゖ]/.test(c) ? c : null;
  }
  const c = bare(item.fr).normalize('NFD').replace(/[̀-ͯ]/g, '')[0]?.toUpperCase();
  return c && /[A-Z]/.test(c) ? c : null;
}

export async function round(ctx) {
  const usable = ctx.pool().filter((it) => initial(it));
  const byKey = new Map();
  for (const it of usable) {
    const k = initial(it);
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(it);
  }
  const keys = [...byKey.keys()];
  const n = Math.min(ctx.lv(ctx.opts.n || [2, 3, 3]), keys.length);
  let key = pickOne(keys);
  if (key === ctx.last && keys.length > 1) key = pickOne(keys.filter((k) => k !== key));
  ctx.last = key;
  const target = pickOne(byKey.get(key));
  // one distractor per other initial, so no two cards share a first letter
  const others = shuffle(keys.filter((k) => k !== key)).slice(0, n - 1).map((k) => pickOne(byKey.get(k)));

  ctx.stage.append(speakable(h('div', { class: 'show' }, h('span', { class: 'glyph' }, key)), phrase('letter', key)));
  ctx.ask(() => phrase('startsWith', key));
  await choose(ctx, {
    items: shuffle([target, ...others]),
    correct: target,
    render: (it) => visual(it),
    after: (it) => word(it),
    onWrong: (it) => phrase('itIs', word(it)),
  });
}
