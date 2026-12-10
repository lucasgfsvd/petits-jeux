// Toy: my calendar. The real month with today ⭐; ◀ ▶ change month (it says
// the month and its season); touching a day says the full date and lights its
// week; touching a weekday letter says the day; 📍 says today's date.
import { h, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { lang, word, label } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { days, months, seasons, dateWord } from '../data/calendar.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('mycalendar', `
.mcal { background: #fff; border-radius: 28px; box-shadow: var(--shadow); padding: 10px 12px 12px; width: min(1000px, 100%); display: flex; flex-direction: column; gap: 8px;
  flex: 1; min-height: 0; } /* fills the stage: day rows as tall as the screen allows */
.mcal-head { display: flex; align-items: center; justify-content: center; gap: 24px; }
.mcal-title { font-size: clamp(28px, 5vmin, 42px); font-weight: 800; display: flex; align-items: center; gap: 12px; }
.mcal-title .e { font-size: 1.3em; }
.mcal-arrow { font-size: 44px; width: 92px; height: 120px; flex: none; border-radius: 22px; background: #fff3e0; box-shadow: var(--shadow); }
.mcal-grid { display: grid; grid-template-columns: repeat(7, 1fr); grid-template-rows: auto; grid-auto-rows: 1fr; gap: 4px; flex: 1; min-height: 0; }
.mcal-wd { font-size: clamp(20px, 3.6vmin, 30px); font-weight: 800; color: #8d6e63; text-align: center; padding: 0; border-radius: 12px; }
.mcal-wd.we, .mcal-day.we { color: #c62828; }
.mcal-day { font-size: clamp(22px, 4.4vmin, 38px); font-weight: 800; min-height: 60px; border-radius: 14px; background: #fff8e1; position: relative; }
.mcal-day.today { background: #fff176; outline: 4px solid var(--accent); }
.mcal-day.today::after { content: '⭐'; position: absolute; top: -10px; right: -6px; font-size: 22px; }
.mcal-day.week { background: #b3e5fc; }
.mcal-day.picked { background: #81c784; color: #fff; }
.mcal-body { flex: 1; min-height: 0; display: flex; align-items: center; gap: 10px; }
.mcal-body .mcal-grid { flex: 1; align-self: stretch; }
.mcal-side { display: flex; flex-direction: column; gap: 12px; }
.mcal-btn { font-size: 40px; height: 88px; min-width: 96px; border-radius: 22px; background: #fff; box-shadow: var(--shadow); }
`);

const idxOf = (date) => (date.getDay() + 6) % 7; // Monday = 0
const seasonOf = (m) => seasons[months[m].season];

/** "samedi 14 décembre" / "じゅうにがつ じゅうよっか、どようび" for a JS date. */
export function fullDate(date) {
  const day = days[idxOf(date)];
  return calPhrase('fullDate', label(day), dateWord(date.getDate())[lang()], word(months[date.getMonth()]));
}

export function round(ctx) {
  const today = new Date();
  let y = today.getFullYear();
  let m = today.getMonth();
  const box = h('div', { class: 'mcal' });

  const btn = (cls, txt, on) => {
    const b = h('button', { class: cls }, txt);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); on(); });
    return b;
  };

  function draw() {
    const month = months[m];
    const title = speakable(h('div', { class: 'mcal-title' }, h('span', { class: 'e' }, month.e), `${label(month)} ${y}`),
      () => calPhrase('monthIsIn', word(month), word(seasonOf(m))));
    const here = btn('mcal-btn', '📍', () => {
      if (y !== today.getFullYear() || m !== today.getMonth()) { y = today.getFullYear(); m = today.getMonth(); draw(); }
      ctx.say(calPhrase('todayIs', fullDate(today)));
    });
    const head = h('div', { class: 'mcal-head' }, title);
    const grid = h('div', { class: 'mcal-grid' }, ...days.map((d, i) =>
      speakable(h('div', { class: `mcal-wd${i >= 5 ? ' we' : ''}` }, d.short[lang()]), label(d))));
    const first = new Date(y, m, 1);
    for (let i = 0; i < idxOf(first); i++) grid.append(h('span'));
    const last = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let d = 1; d <= last; d++) {
      const date = new Date(y, m, d);
      const isToday = date.toDateString() === today.toDateString();
      const cell = h('button', { class: `mcal-day${idxOf(date) >= 5 ? ' we' : ''}${isToday ? ' today' : ''}`, 'data-day': d }, String(d));
      cell.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sfx.pop();
        // light the whole week (Monday…Sunday) of the touched day
        const start = d - idxOf(date);
        cells.forEach((c, k) => {
          c.classList.toggle('week', k + 1 >= start && k + 1 < start + 7);
          c.classList.toggle('picked', k + 1 === d);
        });
        flash(cell, 'bounce', 500);
        ctx.say(fullDate(date));
      });
      cells.push(cell);
      grid.append(cell);
    }
    // the arrows sit beside the month, so its rows get the screen's height
    const body = h('div', { class: 'mcal-body' }, btn('mcal-arrow', '◀', () => turn(-1)), grid, h('div', { class: 'mcal-side' }, btn('mcal-arrow', '▶', () => turn(1)), here));
    box.replaceChildren(head, body);
  }

  function turn(d) {
    m += d;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    draw();
    ctx.say(calPhrase('monthIsIn', word(months[m]), word(seasonOf(m))));
  }

  draw();
  ctx.stage.append(box);
  ctx.ask(() => calPhrase('exploreCal'));
  ctx.how = () => ({ move: 'tap', from: box.querySelector('.mcal-day.today') || box.querySelector('.mcal-day') });
  return new Promise(() => {});
}
