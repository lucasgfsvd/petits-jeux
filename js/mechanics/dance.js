// La danse: pick a dancer, music plays, and the voice gives directions —
// raise the right hand, duck, jump, go left… — which the child does WITH THE
// FINGER on the puppet (dance/limbs.js). After ~3 s the part to move glows with an
// arrow. Five done = one round. Free movement is always allowed (it is a toy
// too); limbs drift back down between directions.
// Mirror rule: the dancer faces the child; "droite"/みぎ = the screen's right.
import { h, sleep } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { sparkle, confetti } from '../core/celebrate.js';
import { phrase } from '../data/phrases.js';
import { dancePhrase } from '../data/phrases-dance.js';
import { startMusic, stepSeconds } from './ballet/music.js';
import { makePuppet, PARTS } from './dance/puppet.js';
import { attachGrab } from './dance/limbs.js';
import { nextMove, completes, MOVES } from './dance/moves.js';
import { makeStage, pickDancer, SONGS } from './dance/stage.js';

const PER_ROUND = 5;
const PART_WORD = { handR: 'partHandR', handL: 'partHandL', kneeR: 'partKneeR', kneeL: 'partKneeL' };

export async function round(ctx) {
  const world = ctx.game.id.startsWith('b-') ? 'big' : 'small';
  if (!ctx.dancer) {
    ctx.ask(() => dancePhrase('pickDancer'));
    ctx.dancer = await pickDancer(ctx);
  }
  if (!ctx.music) {
    const song = SONGS[Math.floor(Math.random() * SONGS.length)];
    ctx.music = { stop: startMusic(ctx, song), start: performance.now(), beatMs: stepSeconds(song) * 2000 };
    ctx.ask(() => dancePhrase('letsDance'));
    await sleep(2600);
  }

  const stage = makeStage();
  let puppet = null;
  let move = null;
  let done = null; // resolves the current direction
  let hintTimer = 0;
  let askedAt = 0; // a gesture begun before the direction was asked does not count

  const hint = (on) => {
    clearTimeout(hintTimer);
    puppet.glow([]);
    stage.arrow(null);
    if (!on || !move) return;
    hintTimer = setTimeout(() => {
      const [part, glyph] = typeof move.hint === 'function' ? move.hint(puppet.pose, world) : move.hint;
      const glowParts = part === 'hands' ? ['handL', 'handR'] : [part];
      puppet.glow(glowParts);
      const anchor = PARTS[glowParts[0]];
      const pt = part === 'spin'
        ? (() => { const r = puppet.spinBtn.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - 30 }; })()
        : anchor ? puppet.screenPoint(anchor.at[0] + (anchor.side === 1 ? -55 : 55), anchor.at[1] - 40)
          : puppet.screenPoint(part === 'body' && glyph === '⬅️' ? -40 : 240, 160);
      stage.arrow(pt, glyph);
    }, 3000);
  };

  const react = (kind, startedAt) => {
    if (startedAt < askedAt) return;
    if (move && done && completes(move, kind, puppet.pose, world)) {
      const finish = done;
      done = null;
      hint(false);
      finish();
    }
  };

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
      onSpin: (t) => react('spin', t),
      onTouch: (part) => ctx.say(PART_WORD[part] ? dancePhrase(PART_WORD[part]) : word(dancer)),
    });
  }

  const change = h('button', { class: 'dn-change', 'aria-label': 'change dancer' }, '🎭');
  change.addEventListener('pointerdown', async (e) => {
    e.preventDefault();
    hint(false);
    ctx.say(dancePhrase('changeDancer'));
    ctx.dancer = await pickDancer(ctx);
    ctx.stage.replaceChildren(stage.el);
    build(ctx.dancer);
    if (move) { ctx.ask(() => dancePhrase(move.id)); hint(true); }
  });
  stage.el.append(change);
  ctx.stage.replaceChildren(stage.el);
  build(ctx.dancer);

  for (let i = 0; i < PER_ROUND && ctx.alive; i++) {
    // window.__pjDanceQueue (tests only) fixes the order of the directions.
    const queued = window.__pjDanceQueue?.shift();
    move = queued ? MOVES[queued] : nextMove(world, puppet.pose, move?.id);
    // Lower the limbs, except a raised hand the next direction asks to lower.
    ['handL', 'handR', 'kneeL', 'kneeR'].forEach((id) => {
      if (!(move.id === `${id}Down`)) puppet.setLimb(id, 0);
    });
    await new Promise((resolve) => {
      done = resolve;
      askedAt = Date.now();
      window.__pjDanceMove = move.id; // read by tests: the direction now asked
      ctx.ask(() => dancePhrase(move.id));
      hint(true);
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
  hint(false);
  puppet.play('spin');
  confetti(40);
  await ctx.say(dancePhrase('roundEnd'));
}
