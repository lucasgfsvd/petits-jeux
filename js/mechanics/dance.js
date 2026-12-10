// La danse: the next dancer starts at once (🎭 changes it), music plays,
// and the voice gives directions —
// jump, duck, spin, clap, both hands up… The child presses the big PICTURE
// of the move under the stage (dance/bar.js) and the dancer does it; the
// 5-year-old also gets left/right directions done by tapping the dancer's own
// hand or knee (or going left/right). The answer glows soon for the 3-year-old
// (1.2 s), later for the 5-year-old (3 s), and after two other moves.
// Any other move is still danced (no fail state) and named, then the direction
// is said again. Five directions = one round.
// Mirror rule: the dancer faces the child; "droite"/みぎ = the screen's right.
import { sleep } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { sparkle, confetti } from '../core/celebrate.js';
import { phrase } from '../data/phrases.js';
import { dancePhrase } from '../data/phrases-dance.js';
import { startMusic, stepSeconds } from './ballet/music.js';
import { makePuppet, PARTS } from './dance/puppet.js';
import { attachGrab } from './dance/limbs.js';
import { nextMove, completes, hintOf, MOVES, BUTTONS } from './dance/moves.js';
import { perform, toggleLimb } from './dance/actions.js';
import { makeBar } from './dance/bar.js';
import { makeStage, pickDancer, SONGS } from './dance/stage.js';
import { dancers } from './dance/dancers.js';
import { nextOf } from '../core/modes.js';

const PER_ROUND = 5;
const HINT_MS = { small: 1200, big: 3000 };
const PART_WORD = { handR: 'partHandR', handL: 'partHandL', kneeR: 'partKneeR', kneeL: 'partKneeL' };

export async function round(ctx) {
  const world = ctx.game.id.startsWith('b-') ? 'big' : 'small';
  // no menu: the next dancer at once (🎭 changes it)
  ctx.dancer ??= nextOf(ctx, dancers, 'dancer');

  const stage = makeStage();
  const half = () => stage.el.getBoundingClientRect().width / 2;
  let puppet = null;
  let move = null;
  let done = null; // resolves the current direction
  let hintTimer = 0;
  let askedAt = 0; // a drag begun before the direction was asked does not count
  let busy = false; // a button move is playing

  const hintOff = () => {
    clearTimeout(hintTimer);
    puppet.glow([]);
    stage.arrow(null);
    bar.glow(null);
  };
  const hintNow = () => {
    if (!move || !done) return;
    if (move.button) { bar.glow(move.button); return; }
    const [part, glyph] = hintOf(move, puppet.pose);
    puppet.glow([part]);
    const a = PARTS[part];
    stage.arrow(puppet.screenPoint(a.at[0] + (a.side === 1 ? -55 : 55), a.at[1] - 40), glyph);
  };
  const hintLater = () => { hintOff(); hintTimer = setTimeout(hintNow, HINT_MS[world]); };
  ctx.showHint = hintNow; // idle and after two other moves (context.js)
  const target = () => (move?.button ? bar.buttons[move.button] : null);

  const finish = () => {
    const f = done;
    done = null;
    hintOff();
    f();
  };
  // A drag (free play) completes a move but never counts as a miss.
  const react = (kind, startedAt) => {
    if (startedAt < askedAt || !move || !done) return;
    if (completes(move, kind, puppet.pose)) finish();
  };
  // A tap or a button is a choice: right → done; anything else is named.
  const choice = async (kind, nameIt) => {
    if (!move || !done) return;
    if (completes(move, kind, puppet.pose)) { finish(); return; }
    if (move.parts.includes(kind)) { // halfway through a two-part move: the glow moves on
      const shown = stage.el.querySelector('.dn-ring.on');
      if (shown) { hintOff(); hintNow(); } else hintLater();
      return;
    }
    ctx.misses += 1;
    if (ctx.misses >= 2) hintNow();
    await ctx.say(nameIt);
    if (done) ctx.repeat();
  };

  const bar = makeBar(BUTTONS[world], async (id, btn) => {
    if (busy) return;
    busy = true;
    sfx.tap();
    sparkle(btn, 6);
    await perform(puppet, id, half());
    busy = false;
    choice(id, dancePhrase(`did_${id}`));
  });

  function build(dancer) {
    if (puppet) puppet.el.remove();
    puppet = makePuppet(dancer.svg());
    stage.el.append(puppet.el);
    attachGrab(puppet, stage.el, {
      onLimb: (id, t) => react(id, t),
      onWave: (id, t) => react('wave', t),
      onMove: (t) => react('move', t),
      onDuck: (t) => react('duck', t),
      onJump: (t) => react('jump', t),
      onTouch: (part) => {
        if (!PART_WORD[part]) { ctx.say(word(dancer)); return; }
        toggleLimb(puppet, part);
        sfx.tap();
        const named = phrase('itIs', dancePhrase(PART_WORD[part]));
        if (!move || !done) { ctx.say(named); return; }
        setTimeout(() => choice(part, named), 300);
      },
    });
  }

  const change = stage.changeButton(async () => {
    hintOff();
    ctx.say(dancePhrase('changeDancer'));
    ctx.dancer = await pickDancer(ctx);
    ctx.stage.replaceChildren(stage.el, bar.el);
    build(ctx.dancer);
    if (move && done) { ctx.ask(() => dancePhrase(move.id)); hintLater(); }
  });
  stage.el.append(change);
  ctx.stage.replaceChildren(stage.el, bar.el);
  build(ctx.dancer);
  // the music starts with the dancer already on stage (never an empty screen)
  if (!ctx.music) {
    const song = SONGS[Math.floor(Math.random() * SONGS.length)];
    ctx.music = { stop: startMusic(ctx, song), start: performance.now(), beatMs: stepSeconds(song) * 2000 };
    ctx.ask(() => dancePhrase(world === 'big' ? 'letsDanceBig' : 'letsDance'), { picture: '💃' });
    await sleep(world === 'big' ? 4200 : 3000);
    if (!ctx.alive) return;
  }

  for (let i = 0; i < PER_ROUND && ctx.alive; i++) {
    // window.__pjDanceQueue (tests only) fixes the order of the directions.
    const queued = window.__pjDanceQueue?.shift();
    move = queued ? MOVES[queued] : nextMove(world, puppet.pose, move?.id);
    // Back to the middle, limbs down — except a raised hand the next direction asks to lower.
    puppet.setX(0, half());
    ['handL', 'handR', 'kneeL', 'kneeR'].forEach((id) => {
      if (move.id !== `${id}Down`) puppet.setLimb(id, 0);
    });
    ctx.misses = 0;
    await new Promise((resolve) => {
      done = resolve;
      askedAt = Date.now();
      ctx.hintTarget = target();
      window.__pjDanceMove = move.id; // read by tests: the direction now asked
      ctx.ask(() => dancePhrase(move.id));
      hintLater();
    });
    window.__pjDanceMove = null;
    if (!ctx.alive) return;
    sfx.good();
    puppet.play('happy');
    sparkle(puppet.body, 12);
    await ctx.say(phrase('bravo'));
    // The next direction comes on the beat.
    const m = ctx.music;
    const wait = m.beatMs - ((performance.now() - m.start) % m.beatMs);
    await sleep(wait + 150);
  }
  hintOff();
  puppet.play('spin');
  confetti(40);
  await ctx.say(dancePhrase('roundEnd'));
}
