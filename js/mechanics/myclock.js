// Toy: my clock. Turn the hands (or tap ➖ ➕) and hear the time; the sky and
// the picture of what we do then follow the hours round the day. 🎯 asks for
// a time to set ("Mets l'horloge sur trois heures !"); setting it is celebrated.
// opts.simple: the 3-year-old's clock (short hand only, ½ button, o'clock challenges).
import { h, randInt, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { lang } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { confetti } from '../core/celebrate.js';
import { makeFace } from './time/face.js';
import { timeWords, sayTime, clockPhrase, activityAt, skyAt } from '../data/phrases-clock.js';

useStyle('myclock', `
.game.myclock .stage { flex-direction: row; gap: 28px; }
.mc-side { display: flex; flex-direction: column; gap: 14px; align-items: stretch; width: min(360px, 40vw); }
.mc-lcd { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: clamp(52px, 10vmin, 92px); font-weight: 800; text-align: center;
  color: #76ff03; background: #263238; padding: 6px 18px; border-radius: 22px; box-shadow: inset 0 0 0 6px #37474f, var(--shadow); }
.mc-sky { border-radius: 22px; padding: 10px 14px; display: flex; align-items: center; gap: 12px; box-shadow: var(--shadow); color: #fff;
  font-size: 26px; font-weight: 800; text-shadow: 0 2px 4px rgba(0,0,0,.35); transition: background .6s; }
.mc-sky .e { font-size: 52px; line-height: 1; }
.mc-act { background: #fff; border-radius: 22px; box-shadow: var(--shadow); padding: 10px 14px; display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 700; height: 104px; overflow: hidden; }
.mc-act .e { font-size: 64px; line-height: 1; }
.mc-row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.mc-btn { font-size: 42px; min-width: 92px; height: 92px; border-radius: 24px; background: #fff; box-shadow: var(--shadow); padding: 0 12px; font-weight: 800; }
.mc-btn.on { background: var(--accent); }
.mc-goal { display: flex; align-items: center; justify-content: center; gap: 12px; background: #fff8c4; border-radius: 22px; padding: 6px 14px;
  box-shadow: var(--shadow); font-size: 40px; font-weight: 800; }
.mc-goal[hidden] { display: none; }
.mc-score { font-size: 26px; }
@media (orientation: portrait) { .game.myclock .stage { flex-direction: column; gap: 14px; justify-content: flex-start; } .mc-side { width: min(560px, 92vw); }
  .tf { width: min(78vw, 46vh); } }
`);

const two = (n) => String(n).padStart(2, '0');
const lcdText = (t) => `${(Math.floor(t / 60) % 12) || 12}:${two(t % 60)}`;

export function round(ctx) {
  const simple = !!ctx.opts.simple;
  let goal = null; // minutes (12 h) to set, in challenge mode
  let solved = 0;

  const lcd = speakable(h('div', { class: 'mc-lcd' }), () => sayTime(Math.floor(face.get() / 60), face.get() % 60));
  const skyE = h('span', { class: 'e' });
  const skyL = h('span');
  const sky = speakable(h('div', { class: 'mc-sky' }, skyE, skyL), () => skyL.textContent);
  const actE = h('span', { class: 'e' });
  const actL = h('span');
  const act = speakable(h('div', { class: 'mc-act' }, actE, actL), () => actL.textContent);
  const goalLcd = h('span');
  const score = h('span', { class: 'mc-score' });
  const goalBox = speakable(h('div', { class: 'mc-goal', hidden: true }, '🎯', goalLcd, score), () => goal != null && clockPhrase('setTo', timeWords(Math.floor(goal / 60), goal % 60)));

  const face = makeFace({
    snap: simple ? 30 : 5,
    hourOnly: simple,
    onTurn: (t, hourChanged) => { show(t); sfx.tap(); if (hourChanged) ctx.say(timeWords(Math.floor(t / 60), t % 60)); },
    onRelease: (t) => { show(t); afterMove(t); },
  });

  function show(t) {
    lcd.textContent = lcdText(t);
    const hr = Math.floor(t / 60);
    const s = skyAt(hr);
    sky.style.background = s.bg;
    skyE.textContent = s.e;
    skyL.textContent = s[lang()];
    const a = activityAt(hr);
    if (actE.textContent !== a.e) flash(act, 'bounce', 500);
    actE.textContent = a.e;
    actL.textContent = a[lang()];
  }

  function afterMove(t) {
    if (goal != null && t % 720 === goal) { win(); return; }
    ctx.say(sayTime(Math.floor(t / 60), t % 60));
  }

  function newGoal() {
    let m = 0;
    if (!simple) {
      const steps = solved < 2 ? [0] : solved < 4 ? [0, 30] : solved < 7 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
      m = steps[randInt(0, steps.length - 1)];
    }
    let g;
    do { g = randInt(1, 12) * 60 % 720 + m; } while (g === face.get() % 720);
    goal = g;
    goalLcd.textContent = lcdText(g);
    score.textContent = solved ? `⭐${solved}` : '';
    goalBox.hidden = false;
    ctx.ask(() => clockPhrase('setTo', timeWords(Math.floor(goal / 60), goal % 60)));
  }

  function win() {
    solved += 1;
    sfx.fanfare();
    confetti(40);
    flash(face.el, 'bounce', 600);
    const g = goal;
    goal = null;
    score.textContent = `⭐${solved}`;
    ctx.say(clockPhrase('wellDone', timeWords(Math.floor(g / 60), g % 60))).then(() => {
      if (challenge.classList.contains('on') && ctx.alive) setTimeout(newGoal, 600);
    });
  }

  const btn = (label, on) => {
    const b = h('button', { class: 'mc-btn' }, label);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); on(b); });
    return b;
  };
  const step = (d) => () => { face.set(face.get() + d); show(face.get()); afterMove(face.get()); };
  const challenge = btn('🎯', (b) => {
    b.classList.toggle('on');
    if (b.classList.contains('on')) newGoal();
    else { goal = null; goalBox.hidden = true; ctx.ask(() => clockPhrase(simple ? 'introSimple' : 'intro')); }
  });
  const check = btn('✔️', () => {
    if (goal == null) { afterMove(face.get()); return; }
    const t = face.get();
    if (t % 720 === goal) { win(); return; }
    sfx.bad();
    ctx.say(clockPhrase('notYet', timeWords(Math.floor(t / 60), t % 60), timeWords(Math.floor(goal / 60), goal % 60)));
  });
  const row = h('div', { class: 'mc-row' }, btn('➖', step(-60)), btn('➕', step(60)),
    simple ? btn('½', step(30)) : null, challenge, check);

  const now = new Date();
  face.set(simple ? now.getHours() * 60 : Math.round((now.getHours() * 60 + now.getMinutes()) / 5) * 5);
  show(face.get());
  ctx.stage.append(face.el, h('div', { class: 'mc-side' }, lcd, goalBox, sky, act, row));
  ctx.ask(() => clockPhrase(simple ? 'introSimple' : 'intro'));
  return new Promise(() => {});
}
