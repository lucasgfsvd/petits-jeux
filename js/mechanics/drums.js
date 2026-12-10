// 🥁 Drums (toy): eight big colourful pads, several fingers at once. Each pad
// says its name the first time. ▶ plays a song: the pad to tap glows on
// every beat; a good tap sparkles and fills the star meter.
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { sparkle, confetti } from '../core/celebrate.js';
import { sfx } from '../core/sfx.js';
import { drumPads } from '../data/fun-things.js';
import { funPhrase } from '../data/phrases-fun.js';
import { playPad } from './drums/kit-sounds.js';
import { playSong } from './drums/song.js';
import { makeLane } from './drums/lane.js';

useStyle('drums', `
.drum-room { position: relative; flex: 1; align-self: stretch; border-radius: 28px; box-shadow: var(--shadow);
  background: radial-gradient(circle at 50% 0%, #7e57c2, #311b92); display: flex; flex-direction: column; gap: 12px; padding: 14px; }
.drum-pads { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; min-height: 0; }
.drum-pad { border-radius: 50%; aspect-ratio: 1; max-height: 100%; justify-self: center; align-self: center; width: min(100%, 26vh);
  background: radial-gradient(circle at 35% 30%, #fff8, transparent 45%), var(--c); border: 8px solid #fff3;
  box-shadow: 0 10px 0 rgba(0,0,0,.3); display: grid; place-items: center; font-size: clamp(34px, 7vmin, 64px); touch-action: none; }
.drum-pad.hit { animation: drum-hit .18s; }
@keyframes drum-hit { 50% { scale: .9; box-shadow: 0 4px 0 rgba(0,0,0,.3); } }
.drum-pad.glow { outline: 10px solid #fff; outline-offset: 4px; box-shadow: 0 0 40px 14px #fff9; }
.drum-bar { display: flex; align-items: center; justify-content: center; gap: 16px; }
.drum-play { font-size: 50px; width: 108px; height: 92px; border-radius: 24px; background: #fff; box-shadow: var(--shadow); }
.drum-meter { display: flex; gap: 4px; font-size: 28px; min-height: 36px; }
@media (orientation: portrait) { .drum-pads { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 1fr); } .drum-pad { width: min(100%, 19vh); } }
`);

export function round(ctx) {
  const named = new Set();
  let song = null;
  let target = null;
  const meter = h('div', { class: 'drum-meter' });
  let goodHits = 0;
  const lane = makeLane();

  const pads = drumPads.map((p) => {
    const el = h('button', { class: 'drum-pad', 'data-tap': '', style: { '--c': p.color } }, p.e);
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      playPad(p.id);
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
      if (song && target === p.id) {
        target = null;
        el.classList.remove('glow');
        sparkle(el, 6);
        goodHits += 1;
        if (goodHits % 3 === 0) meter.append('⭐');
      } else if (!song && !named.has(p.id)) {
        named.add(p.id);
        ctx.say(word(p));
      }
    });
    return { p, el };
  });

  const play = h('button', { class: 'drum-play' }, '▶️');
  play.addEventListener('pointerdown', async (e) => {
    e.preventDefault();
    if (song) return;
    sfx.tap();
    meter.replaceChildren();
    goodHits = 0;
    await ctx.say(funPhrase('playAlong'));
    if (!ctx.alive) return;
    play.textContent = '🎵';
    song = playSong((i, padId, ms) => {
      if (!ctx.alive) { song?.stop(); return; }
      pads.forEach((x) => x.el.classList.toggle('glow', x.p.id === padId));
      target = padId;
      lane.show(i);
      setTimeout(() => { if (target === padId) target = null; }, ms * 0.95);
    });
    await song.done;
    song = null;
    target = null;
    lane.clear();
    pads.forEach((x) => x.el.classList.remove('glow'));
    play.textContent = '▶️';
    if (!ctx.alive) return;
    confetti(30);
    sfx.fanfare();
    ctx.say(funPhrase('songDone'));
  });

  ctx.stage.append(h('div', { class: 'drum-room' },
    h('div', { class: 'drum-pads' }, ...pads.map((x) => x.el)),
    h('div', { class: 'drum-bar' }, play, lane.el, meter)));
  ctx.ask(() => funPhrase('drums'));
  return new Promise(() => {});
}
