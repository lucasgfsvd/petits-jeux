// The year as a wheel: 12 months clockwise from January at the top, coloured
// by season. Each round asks in which month an event falls (Christmas…).
// Parents: hold 🎂 for 2 s, then tap the child's birth month.
import { h, flash, freshTarget } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { sparkle } from '../core/celebrate.js';
import { get, set } from '../core/store.js';
import { lang, word } from '../core/i18n.js';
import { months, seasons, yearEvents } from '../data/calendar.js';
import { calPhrase } from '../data/phrases-calendar.js';

const HOLD_MS = 2000;
const FR_SHORT = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const short = (m) => (lang() === 'ja' ? `${m.n}がつ` : FR_SHORT[m.n - 1]);
const [SPRING, SUMMER, AUTUMN, WINTER] = seasons.map((s) => s.hex);

useStyle('yearwheel', `
.yw { position: relative; width: min(88vw, 70vh, 640px); aspect-ratio: 1; border-radius: 50%;
  background: conic-gradient(${WINTER} 0 45deg, ${SPRING} 45deg 135deg, ${SUMMER} 135deg 225deg,
    ${AUTUMN} 225deg 315deg, ${WINTER} 315deg 360deg);
  box-shadow: var(--shadow); }
.yw.setting { outline: 8px dashed #e91e63; outline-offset: 6px; }
.yw-centre { position: absolute; left: 50%; top: 50%; width: 42%; aspect-ratio: 1; transform: translate(-50%, -50%);
  border-radius: 50%; background: #fff; box-shadow: var(--shadow); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2px; text-align: center; }
.yw-centre .e { font-size: clamp(56px, 12vmin, 110px); line-height: 1; }
.yw-centre .l { font-size: clamp(14px, 2.4vmin, 20px); font-weight: 800; padding: 0 10px; }
.yw-month { position: absolute; width: 17%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%;
  background: #fff; box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: center;
  justify-content: center; line-height: 1; }
.yw-month .e { font-size: clamp(26px, 5.5vmin, 46px); }
.yw-month .l { font-size: clamp(11px, 1.9vmin, 16px); font-weight: 800; margin-top: 2px; }
.yw-month .got { position: absolute; top: -14%; right: -14%; font-size: clamp(20px, 4vmin, 34px); }
.yw-month.right { background: #c8e6c9; }
.yw-cake { position: absolute; top: 4px; right: 4px; font-size: 34px; width: 56px; height: 56px; border-radius: 50%;
  background: #fff; box-shadow: var(--shadow); opacity: .7; touch-action: none; }
.yw-cake.on { opacity: 1; outline: 5px solid #e91e63; }
`);

function events() {
  const list = [...yearEvents];
  const b = get('birthdayMonth');
  if (b >= 1 && b <= 12) {
    const name = calPhrase('birthday');
    list.push({ id: 'birthday', e: '🎂', months: [b], fr: name, ja: name });
  }
  return list;
}

/** The 🎂 parent button: a 2-second hold turns on "set the birthday" mode. */
function cakeButton(wheel, state) {
  const cake = h('button', { class: 'yw-cake', 'aria-label': 'birthday' }, '🎂');
  let timer = null;
  const cancel = () => { clearTimeout(timer); timer = null; };
  cake.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.tap();
    cancel();
    timer = setTimeout(() => {
      state.setting = true;
      wheel.classList.add('setting');
      cake.classList.add('on');
      sfx.flip();
    }, HOLD_MS);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => cake.addEventListener(ev, cancel));
  return cake;
}

export function round(ctx) {
  ctx.ywPlaced ??= {}; // month number → emojis already placed, kept across rounds
  const ev = freshTarget(ctx, events());
  const state = { setting: false };
  const wheel = h('div', { class: 'yw' });
  const centre = speakable(h('div', { class: 'yw-centre' }, h('span', { class: 'e' }, ev.e), h('span', { class: 'l' }, word(ev))), () => calPhrase('inMonth', word(ev)));
  const cake = cakeButton(wheel, state);

  return new Promise((resolve) => {
    let done = false;
    const slots = months.map((m) => {
      const ang = ((m.n - 1) * 30 - 90) * (Math.PI / 180);
      const slot = h('button', {
        class: 'yw-month',
        style: { left: `${50 + 40 * Math.cos(ang)}%`, top: `${50 + 40 * Math.sin(ang)}%` },
      }, h('span', { class: 'e' }, m.e), h('span', { class: 'l' }, short(m)),
      ...(ctx.ywPlaced[m.n] || []).map((e) => h('span', { class: 'got' }, e)));
      if (ev.months.includes(m.n)) ctx.hintTarget ??= slot;

      slot.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (state.setting) { // parent is choosing the birth month
          state.setting = false;
          set('birthdayMonth', m.n);
          wheel.classList.remove('setting');
          cake.classList.remove('on');
          sfx.fanfare();
          sparkle(slot, 12);
          ctx.say(calPhrase('eventIsIn', calPhrase('birthday'), word(m)));
          return;
        }
        if (done) return;
        if (!ev.months.includes(m.n)) {
          ctx.wrong(slot);
          ctx.say(word(m));
          return;
        }
        done = true;
        const placed = (ctx.ywPlaced[m.n] ||= []);
        if (!placed.includes(ev.e)) {
          placed.push(ev.e);
          slot.append(h('span', { class: 'got' }, ev.e));
        }
        flash(slot, 'bounce');
        await ctx.say(calPhrase('eventIsIn', word(ev), word(m)));
        await ctx.right(slot);
        resolve();
      });
      return slot;
    });
    wheel.append(...slots, centre);
    ctx.stage.append(h('div', { style: { position: 'relative' } }, wheel, cake));
    ctx.ask(() => calPhrase('inMonth', word(ev)));
  });
}
