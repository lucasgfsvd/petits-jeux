// The game screen: 🏠 home button, an optional corner button (ctx.setCorner,
// e.g. the ways to play), progress dots, the picture bubble (core/bubble.js)
// and 🔊, and the endless loop of rounds (5 rounds = one star, then it gets a
// bit harder). The coach (core/coach.js) shows the hand: round 1 is guided.
import { h, sleep } from './ui.js';
import { makeContext } from './context.js';
import { bigWin } from './celebrate.js';
import { addStar } from './store.js';
import { phrase } from '../data/phrases.js';
import { tr } from './i18n.js';
import { sayTextOf } from './spoken.js';
import { stopAllSound } from './sfx.js';
import { playMusic } from './music.js';
import { logOpen, logRound, logClose } from './playlog.js';
import { makeCoach } from './coach.js';
import { makeBubble } from './bubble.js';
import { watchDeadTouches } from './touch-feedback.js';

const ROUNDS_PER_STAR = 5;
const MAX_LEVEL = 5; // option arrays [per level] have up to 6 steps: harder for 30 rounds

/** start: optional choices made before opening (e.g. { mode } from the corner button). */
export async function openGame(game, root, onExit, start = {}) {
  stopAllSound(); // nothing from the previous game may carry over
  const mech = await import(`../mechanics/${game.mech}.js`);
  const stage = h('div', { class: 'stage' });
  const dots = h('div', { class: 'dots' },
    ...Array.from({ length: ROUNDS_PER_STAR }, () => h('span', { class: 'dot' })));
  const ctx = makeContext(game, stage);
  ctx.start = start;
  logOpen(game.id);
  playMusic(game); // quiet background loop (core/music.js); closing the game cuts it
  const coach = makeCoach(ctx, { world: game.id.startsWith('b-') ? 'big' : 'small' });
  const bubble = makeBubble(() => ctx.repeat());
  ctx.onAsk = (picture) => bubble.show(picture);
  ctx.onWrong = () => coach.wrong();
  ctx.onStop = () => { coach.stop(); bubble.clear(); };
  /** Open this game again with other start choices (the corner button). */
  ctx.restart = (next) => { ctx.stop(); openGame(game, root, onExit, next); };
  const left = h('div', { class: 'bar-group' });
  /** A picture button in the top corner; tapping it calls onTap. */
  ctx.setCorner = (pic, onTap) => {
    const b = h('button', { class: 'hbtn corner', 'aria-label': 'choose' }, pic);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
    left.replaceChildren(b);
  };
  if (window.__pj) window.__pj.ctx = ctx; // tests only: tests/play.mjs reads hintTarget and the prompt

  const exit = (e) => {
    e?.preventDefault();
    ctx.stop();
    logClose();
    onExit();
  };
  const bar = h('div', { class: 'bar' },
    h('div', { class: 'bar-group' }, h('button', { class: 'hbtn', 'aria-label': 'home', onpointerdown: exit }, '🏠'), left),
    game.toy ? h('div', { class: 'title' }, game.icon) : dots,
    h('div', { class: 'bar-group' }, bubble.el,
      h('button', { class: 'hbtn', 'aria-label': 'repeat', onpointerdown: (e) => { e.preventDefault(); ctx.repeat(); } }, '🔊')));
  const screen = h('div', { class: `game ${game.mech}` }, bar, stage);
  root.replaceChildren(screen);
  watchDeadTouches(screen, stage, () => ctx.alive); // no touch goes unanswered

  // Any label marked with speakable() says itself when touched.
  screen.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.('[data-say]');
    // play areas (ball courts, pitches) are quiet: touching there is playing
    if (el && screen.contains(el) && !el.closest('[data-quiet]')) ctx.say(sayTextOf(el));
  });

  // Say the game's name while the first round is drawn; the first
  // instruction waits for it (at most 2.5 s).
  ctx.intro = Promise.race([ctx.say(tr(game.name)), sleep(2500)]);

  let done = 0;
  let n = 0;
  while (ctx.alive) {
    stage.replaceChildren();
    ctx.misses = 0;
    ctx.hintTarget = null;
    ctx.how = null;
    bubble.clear();
    coach.round(n++);
    try {
      await mech.round(ctx);
    } catch (err) {
      console.error(err);
      if (ctx.alive) exit();
      return;
    }
    if (!ctx.alive) return;
    done += 1;
    logRound(game.id);
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < done));
    if (done === ROUNDS_PER_STAR) {
      addStar(game.id);
      ctx.say(phrase('bigWin'));
      await bigWin(screen);
      done = 0;
      [...dots.children].forEach((d) => d.classList.remove('on'));
      ctx.level = Math.min(ctx.level + 1, MAX_LEVEL);
    } else {
      await sleep(700);
    }
  }
}
