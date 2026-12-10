// Toy: the days song (opts.kind 'days') or the months song ('months').
// ▶ sings them in order to a little tune, each one lighting up; 👆 "your turn":
// the next one glows and the child taps along; any of them can be touched to hear it.
import { h, sleep, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx, SCALE } from '../core/sfx.js';
import { lang, label } from '../core/i18n.js';
import { confetti } from '../core/celebrate.js';
import { days, months } from '../data/calendar.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('song', `
.song-items { display: grid; gap: 12px; width: min(1000px, 100%); }
.song-items.days { grid-template-columns: repeat(7, 1fr); }
.song-items.months { grid-template-columns: repeat(6, 1fr); }
@media (orientation: portrait) { .song-items.days { grid-template-columns: repeat(4, 1fr); } .song-items.months { grid-template-columns: repeat(4, 1fr); } }
.song-it { background: #fff; border-radius: 24px; box-shadow: var(--shadow); padding: 12px 4px; display: flex; flex-direction: column; align-items: center; gap: 6px;
  transition: transform .15s, background .15s; min-height: clamp(110px, 20vmin, 170px); justify-content: center; }
.song-it .big { font-size: clamp(36px, 7vmin, 64px); font-weight: 800; line-height: 1; }
.song-it .lab { font-size: clamp(14px, 2.4vmin, 20px); font-weight: 700; text-align: center; }
.song-it.lit { background: #ffeb3b; transform: scale(1.12); }
.song-it.next { animation: hint .9s ease-in-out infinite; background: #fff8c4; }
.song-it.done { background: #c8e6c9; }
.song-bar { display: flex; gap: 18px; justify-content: center; }
.song-btn { font-size: 50px; width: 120px; height: 96px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
.song-btn.on { background: var(--accent); }
`);

// Original little tunes: one note per day / month (indexes into SCALE).
const TUNES = { days: [0, 2, 4, 2, 5, 4, 7], months: [0, 2, 4, 0, 4, 5, 7, 5, 4, 2, 1, 0] };

export function round(ctx) {
  const kind = ctx.opts.kind === 'months' ? 'months' : 'days';
  const list = kind === 'months' ? months : days;
  const tune = TUNES[kind];
  let mode = 'free'; // 'free' | 'sing' | 'turn'
  let next = 0;
  let token = 0;

  const note = (i, dur = 0.5) => { sfx.note(SCALE[tune[i]], dur); sfx.note(SCALE[tune[i]] / 2, dur * 0.8); };
  const top = (it) => (kind === 'months' ? it.e : it.short[lang()]);

  const items = list.map((it, i) => {
    const b = h('button', { class: 'song-it' }, h('span', { class: 'big' }, top(it)), h('span', { class: 'lab' }, label(it)));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(i); });
    return b;
  });

  function tap(i) {
    if (mode === 'sing') return;
    if (mode === 'turn' && i !== next) {
      sfx.bad();
      flash(items[i], 'wiggle');
      ctx.say(label(list[i]));
      flash(items[next], 'hint', 1800);
      return;
    }
    note(i);
    flash(items[i], 'bounce', 500);
    ctx.say(label(list[i]));
    if (mode === 'turn') {
      items[i].classList.remove('next');
      items[i].classList.add('done');
      next += 1;
      if (next < list.length) items[next].classList.add('next');
      else finishTurn();
    }
  }

  async function sing() {
    const my = ++token;
    stopTurn();
    mode = 'sing';
    playBtn.classList.add('on');
    for (let i = 0; i < list.length; i++) {
      if (my !== token || !ctx.alive) return;
      items.forEach((b, k) => b.classList.toggle('lit', k === i));
      note(i, 0.6);
      await Promise.all([Promise.race([ctx.say(label(list[i])), sleep(1600)]), sleep(750)]);
    }
    if (my !== token) return;
    items.forEach((b) => b.classList.remove('lit'));
    [0, 2, 4, 7].forEach((n, k) => setTimeout(() => sfx.note(SCALE[n], 0.6), k * 90));
    mode = 'free';
    playBtn.classList.remove('on');
  }

  function startTurn() {
    token++;
    items.forEach((b) => b.classList.remove('lit', 'done', 'next'));
    playBtn.classList.remove('on');
    mode = 'turn';
    next = 0;
    turnBtn.classList.add('on');
    items[0].classList.add('next');
    ctx.say(calPhrase('yourTurn'));
  }
  function stopTurn() {
    turnBtn.classList.remove('on');
    items.forEach((b) => b.classList.remove('next', 'done'));
  }
  function finishTurn() {
    mode = 'free';
    turnBtn.classList.remove('on');
    sfx.fanfare();
    confetti(40);
    setTimeout(() => { ctx.say(calPhrase('songDone')); items.forEach((b) => b.classList.remove('done')); }, 700);
  }

  const mk = (txt, on) => {
    const b = h('button', { class: 'song-btn' }, txt);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); on(); });
    return b;
  };
  const playBtn = mk('▶️', () => sing());
  const turnBtn = mk('👆', () => (mode === 'turn' ? (stopTurn(), (mode = 'free')) : startTurn()));

  ctx.stage.append(h('div', { class: `song-items ${kind}` }, ...items), h('div', { class: 'song-bar' }, playBtn, turnBtn));
  ctx.ask(() => calPhrase(kind === 'months' ? 'monthsSong' : 'daysSong'));
  return new Promise(() => {});
}
