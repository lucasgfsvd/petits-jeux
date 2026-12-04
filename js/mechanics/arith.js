// "2 plus 3 ?" / "5 moins 2 ?" with pictures; answer with a number.
// opts: op ('+'|'-'), max [per level]
import { h, randInt, pickOne, sample, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual, emojiGroup } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { numbers } from '../data/basics.js';
import { counters } from '../data/counters.js';
import { useStyle } from '../core/style.js';

useStyle('arith', `
.arith-row { flex-wrap: wrap; max-width: 95vw; }
.arith-row .group { max-width: 440px; }
.arith-sign { font-size: clamp(50px, 10vmin, 90px); font-weight: 800; }
.group .gone { opacity: .3; position: relative; }
.group .gone::after { content: '✖'; position: absolute; inset: 0; display: grid; place-items: center; color: #e53935; opacity: 1; }
`);

function problem(op, max) {
  if (op === '-') {
    const a = randInt(2, max);
    const b = randInt(1, a - 1);
    return { a, b, ans: a - b };
  }
  const a = randInt(1, max - 1);
  const b = randInt(1, max - a);
  return { a, b, ans: a + b };
}

export async function round(ctx) {
  const op = ctx.opts.op || '+';
  const max = ctx.lv(ctx.opts.max || [5]);
  let p = problem(op, max);
  if (`${p.a}${op}${p.b}` === ctx.last) p = problem(op, max);
  ctx.last = `${p.a}${op}${p.b}`;
  const e = pickOne(counters);

  let show;
  if (op === '-') {
    const g = speakable(emojiGroup(e, p.a), word(numbers[p.a]));
    [...g.children].slice(p.a - p.b).forEach((s) => s.classList.add('gone'));
    show = h('div', { class: 'show arith-row' }, g,
      speakable(h('span', { class: 'arith-sign' }, `${p.a} − ${p.b}`), () => phrase('minus', word(numbers[p.a]), word(numbers[p.b]))));
  } else {
    show = h('div', { class: 'show arith-row' }, speakable(emojiGroup(e, p.a), word(numbers[p.a])),
      speakable(h('span', { class: 'arith-sign' }, '+'), () => phrase('plus', word(numbers[p.a]), word(numbers[p.b]))),
      speakable(emojiGroup(e, p.b), word(numbers[p.b])));
  }
  ctx.stage.append(show);

  const target = numbers[p.ans];
  const others = sample(numbers.slice(0, max + 1), 2, [target]);
  const A = word(numbers[p.a]);
  const B = word(numbers[p.b]);
  ctx.ask(() => phrase(op === '-' ? 'minus' : 'plus', A, B));
  await choose(ctx, {
    items: shuffle([target, ...others]).sort((x, y) => x.n - y.n),
    correct: target,
    render: (it) => visual(it, 'number'),
    after: (it) => word(it),
  });
}
