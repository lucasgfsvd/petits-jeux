// A real month page (Monday first). Level 0: "Trouve le 14 !"; level 1:
// "Trouve le samedi 14 !"; level 2: today ⭐ and a birthday 🎂 a few days
// later — how many days until the birthday? (answered with number cards)
import { h, randInt, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { useStyle } from '../core/style.js';
import { visual } from '../core/render.js';
import { label, lang, word } from '../core/i18n.js';
import { days, months, dateWord } from '../data/calendar.js';
import { numbers } from '../data/basics.js';
import { calPhrase } from '../data/phrases-calendar.js';
import { phrase } from '../data/phrases.js';

useStyle('calendar', `
.cal-page { background: var(--card); border-radius: 24px; box-shadow: var(--shadow); padding: 10px 14px 14px; }
.cal-title { text-align: center; font-size: clamp(26px, 5vmin, 40px); font-weight: 800; margin-bottom: 6px; }
.cal-grid { display: grid; grid-template-columns: repeat(7, var(--cell)); gap: 6px; --cell: clamp(52px, 10.5vmin, 84px); }
.cal-page.small .cal-grid { --cell: clamp(40px, 7.4vmin, 60px); }
.cal-head { text-align: center; font-weight: 800; font-size: clamp(16px, 3vmin, 24px); color: #8d6e63; }
.cal-cell { height: calc(var(--cell) * .82); border-radius: 14px; background: #fff3e0; font-weight: 800;
  font-size: clamp(22px, 4.4vmin, 36px); position: relative; }
.cal-page.small .cal-cell { font-size: clamp(16px, 3vmin, 24px); }
/* a page whose days are tapped fills the stage's height: rows as tall as the screen allows (≈88 px) */
.cal-page:not(.small) { flex: 1; min-height: 0; width: min(100%, 760px); display: flex; flex-direction: column; }
.cal-page:not(.small) .cal-grid { flex: 1; min-height: 0; grid-template-columns: repeat(7, 1fr); grid-auto-rows: 1fr; grid-template-rows: auto; }
.cal-page:not(.small) .cal-cell { height: auto; min-height: 60px; }
.cal-cell.we { background: #ffe0b2; }
.cal-cell.right { background: #c8e6c9; transform: scale(1.1); }
.cal-cell.counted { background: #c8e6c9; }
.cal-mark { position: absolute; top: -10px; right: -8px; font-size: clamp(20px, 3.6vmin, 30px); }
.cal-cell.today { outline: 4px solid var(--accent); }
.cal-answers .card { width: clamp(90px, 16vmin, 140px); }
.cal-answers .glyph { font-size: clamp(50px, 10vmin, 90px); }
`);

function monthPage(y, m, cls) {
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const cells = new Map();
  const grid = h('div', { class: 'cal-grid' }, ...days.map((d) => speakable(h('span', { class: 'cal-head' }, d.short[lang()]), label(d))));
  for (let i = 0; i < first; i++) grid.append(h('span'));
  for (let d = 1; d <= count; d++) {
    const dow = (first + d - 1) % 7;
    const cell = h('button', { class: `cal-cell${dow >= 5 ? ' we' : ''}` }, String(d));
    cells.set(d, cell);
    grid.append(cell);
  }
  const mo = months[m];
  const page = h('div', { class: `cal-page ${cls}` }, speakable(h('div', { class: 'cal-title' }, `${mo.e} ${label(mo)}`), label(mo)), grid);
  return { page, cells, count, dow: (d) => (first + d - 1) % 7 };
}

const dw = (d) => dateWord(d)[lang()];

function tapDate(ctx, cal, target, prompt, spoken) {
  return new Promise((resolve) => {
    let done = false;
    ctx.hintTarget = cal.cells.get(target);
    ctx.ask(prompt);
    for (const [d, cell] of cal.cells) {
      cell.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done) return;
        if (d !== target) {
          ctx.wrong(cell);
          await ctx.say(phrase('itIs', dw(d)));
          if (!done) ctx.repeat();
          return;
        }
        done = true;
        await ctx.say(spoken);
        await ctx.right(cell);
        resolve();
      });
    }
  });
}

export async function round(ctx) {
  const y = new Date().getFullYear();
  let m = randInt(0, 11);
  if (m === ctx.last) m = (m + 5) % 12;
  ctx.last = m;
  const level = ctx.lv(ctx.opts.levels || [0, 1, 2]); // opts.levels caps the difficulty
  const cal = monthPage(y, m, level >= 2 ? 'small' : '');
  ctx.stage.append(cal.page);

  if (level < 2) {
    const target = randInt(1, cal.count);
    const dayWord = label(days[cal.dow(target)]);
    const spoken = level === 0 ? dw(target) : `${dayWord} ${dw(target).replace(/^le /, '')}`;
    const prompt = level === 0
      ? () => calPhrase('findDate', dw(target))
      : () => calPhrase('findDayDate', dayWord, dw(target));
    await tapDate(ctx, cal, target, prompt, spoken);
    return;
  }

  for (const [d, cell] of cal.cells) speakable(cell, dw(d)); // nothing to tap here: they just say their date
  const today = randInt(1, cal.count - 9);
  const gap = randInt(2, 9);
  const t = cal.cells.get(today);
  t.classList.add('today');
  t.append(h('span', { class: 'cal-mark' }, '⭐'));
  cal.cells.get(today + gap).append(h('span', { class: 'cal-mark' }, '🎂'));
  const others = shuffle([gap - 2, gap - 1, gap + 1, gap + 2].filter((k) => k >= 1 && k <= 10)).slice(0, 2);
  ctx.ask(() => calPhrase('daysUntil', dw(today), calPhrase('birthday')));
  await choose(ctx, {
    items: shuffle([gap, ...others]).map((k) => numbers[k]),
    correct: numbers[gap],
    cls: 'cal-answers',
    render: (it) => visual(it, 'number'),
    after: (it) => {
      for (let d = today + 1; d <= today + gap; d++) cal.cells.get(d).classList.add('counted');
      return word(it);
    },
  });
}
