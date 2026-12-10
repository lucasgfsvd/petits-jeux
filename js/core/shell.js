// The game screen: 🏠 home button, progress dots, 🔊 repeat button, and the
// endless loop of rounds (5 rounds = one star, then it gets a bit harder).
import { h, sleep } from './ui.js';
import { makeContext } from './context.js';
import { bigWin } from './celebrate.js';
import { addStar } from './store.js';
import { phrase } from '../data/phrases.js';
import { tr } from './i18n.js';
import { sayTextOf } from './spoken.js';
import { stopAllSound } from './sfx.js';
import { logOpen, logRound, logClose } from './playlog.js';

const ROUNDS_PER_STAR = 5;

export async function openGame(game, root, onExit) {
  stopAllSound(); // nothing from the previous game may carry over
  const mech = await import(`../mechanics/${game.mech}.js`);
  const stage = h('div', { class: 'stage' });
  const dots = h('div', { class: 'dots' },
    ...Array.from({ length: ROUNDS_PER_STAR }, () => h('span', { class: 'dot' })));
  const ctx = makeContext(game, stage);
  logOpen(game.id);
  if (window.__pj) window.__pj.ctx = ctx; // tests only: tests/play.mjs reads hintTarget and the prompt

  const exit = (e) => {
    e?.preventDefault();
    ctx.stop();
    logClose();
    onExit();
  };
  const bar = h('div', { class: 'bar' },
    h('button', { class: 'hbtn', 'aria-label': 'home', onpointerdown: exit }, '🏠'),
    game.toy ? h('div', { class: 'title' }, game.icon) : dots,
    h('button', { class: 'hbtn', 'aria-label': 'repeat', onpointerdown: (e) => { e.preventDefault(); ctx.repeat(); } }, '🔊'));
  const screen = h('div', { class: `game ${game.mech}` }, bar, stage);
  root.replaceChildren(screen);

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
  while (ctx.alive) {
    stage.replaceChildren();
    ctx.misses = 0;
    ctx.hintTarget = null;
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
      ctx.level = Math.min(ctx.level + 1, 2);
    } else {
      await sleep(700);
    }
  }
}
