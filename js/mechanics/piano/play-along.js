// Xylophone "play a song": pick a tune by its picture, hear it once (the bars
// light up and the staff follows), then play it yourself: the next bar glows
// and its note pulses on the staff. A wrong bar just sounds; there is no fail.
import { h, sleep, flash } from '../../core/ui.js';
import { sfx, SCALE } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { confetti } from '../../core/celebrate.js';
import { TUNES, NOTE_NAMES } from '../../data/tunes.js';
import { musicPhrase } from '../../data/phrases-music.js';
import { STAFF_SLOTS } from './staff.js';

const BEAT_MS = 430;

/**
 * bars: the bar buttons; colors: their hex colours; staff: makeStaff();
 * onEnd(): back to free play. Returns { el, active(), onBar(i) }.
 */
export function makePlayAlong(ctx, { bars, colors, staff, onEnd }) {
  let tune = null;
  let mode = 'free'; // 'free' | 'demo' | 'play'
  let next = 0;
  let token = 0;

  // The tune as staff notes, windowed around note `at`.
  function drawTune(at, playing) {
    const start = Math.max(0, Math.min(at - 2, tune.notes.length - STAFF_SLOTS));
    staff.render(tune.notes.slice(start, start + STAFF_SLOTS).map(([step, beats], k) => {
      const i = start + k;
      const state = i === at ? 'now' : i < at ? 'done' : playing ? 'todo' : '';
      return { step, beats, color: colors[step], state, say: word(NOTE_NAMES[step]) };
    }));
  }

  const glow = (i) => bars.forEach((b, k) => b.classList.toggle('glow', k === i));

  async function start(t) {
    const my = ++token;
    tune = t;
    mode = 'demo';
    glow(-1);
    buttons.forEach((b) => b.classList.toggle('on', b.tune === t));
    drawTune(-1, true);
    await Promise.race([ctx.say(word(t)), sleep(2500)]);
    if (my !== token || !ctx.alive) return;
    await Promise.race([ctx.say(musicPhrase('listen')), sleep(2000)]);
    for (let i = 0; i < t.notes.length; i++) {
      if (my !== token || !ctx.alive) return;
      const [step, beats] = t.notes[i];
      sfx.note(SCALE[step], Math.min(0.9, beats * BEAT_MS / 1000));
      flash(bars[step], 'hit', 300);
      drawTune(i, true);
      await sleep(beats * BEAT_MS);
    }
    await sleep(400);
    if (my !== token || !ctx.alive) return;
    mode = 'play';
    next = 0;
    drawTune(0, true);
    glow(t.notes[0][0]);
    ctx.say(musicPhrase('yourTurn'));
  }

  function stop() {
    token++;
    mode = 'free';
    tune = null;
    glow(-1);
    buttons.forEach((b) => b.classList.remove('on'));
    onEnd();
  }

  async function finish() {
    const my = token;
    const done = tune;
    mode = 'free';
    glow(-1);
    drawTune(done.notes.length, false);
    sfx.fanfare();
    confetti(40);
    await sleep(700);
    if (my !== token || !ctx.alive) return;
    await ctx.say(musicPhrase('songDone', word(done)));
    if (my === token && ctx.alive) stop();
  }

  const buttons = TUNES.map((t) => {
    const b = h('button', { class: 'xsong' }, t.e);
    b.tune = t;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.tap();
      if (tune === t && mode !== 'free') stop();
      else start(t);
    });
    return b;
  });

  return {
    el: h('div', { class: 'xsongs' }, ...buttons),
    active: () => mode !== 'free',
    /** A bar was struck (its sound is already playing). */
    onBar(i) {
      if (mode !== 'play') return;
      if (i !== tune.notes[next][0]) { flash(bars[tune.notes[next][0]], 'hint', 1600); return; }
      next += 1;
      if (next >= tune.notes.length) { finish(); return; }
      drawTune(next, true);
      glow(tune.notes[next][0]);
    },
  };
}
