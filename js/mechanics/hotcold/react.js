// How close is it? One reading of "Chaud ou froid" shown everywhere at once:
// the thermometer, the searcher's body, a sound, the voice, and the penguin
// who loves the cold (he slides in, happy, when it is freezing, and runs off
// when it gets hot).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { hcSay } from '../../data/phrases-hotcold.js';
import { bandSound } from './sounds.js';

useStyle('hc-react', `
.hc-peng { position: absolute; left: 2%; bottom: 2%; z-index: 4; font-size: 92px; line-height: 1; pointer-events: none;
  translate: -160% 0; transition: translate .5s ease-in-out; filter: drop-shadow(0 5px 3px rgba(0,0,0,.25)); }
.hc-peng.on { translate: 0 0; animation: hc-waddle .4s ease-in-out infinite alternate; }
@keyframes hc-waddle { from { rotate: -9deg; } to { rotate: 9deg; } }
`);

const LIVE_GAP_MS = 900; // while dragging, the voice says a new reading at most this often

/**
 * How hot a point (screen px) is: heat 0…1 for the thermometer, band 0…3
 * (cold, tepid, hot, burning). Burning = on the hiding place itself.
 */
export function reading(field, pt, place) {
  const f = field.getBoundingClientRect();
  const r = place.getBoundingClientRect();
  const d = Math.hypot(pt.x - (r.left + r.width / 2), pt.y - (r.top + r.height / 2));
  if (d < Math.max(r.width, r.height) * 0.62) return { heat: 1, band: 3 };
  const w = f.width;
  return { heat: Math.max(0.03, Math.min(0.9, 1 - d / w)), band: d < w * 0.3 ? 2 : d < w * 0.5 ? 1 : 0 };
}

/** → feel(pt, how): show the reading at pt; how = 'quiet' | 'live' | 'arrive' (awaitable). */
export function makeFeeler(ctx, { field, thermo, seeker, place }) {
  const peng = h('span', { class: 'hc-peng', 'aria-hidden': 'true' }, '🐧');
  field.append(peng);
  let band = -1;
  let saidAt = 0;
  let pengTurn = 0;
  const api = {
    band: () => Math.max(0, band),
    /** The sentence of the current reading (the thermometer says it when touched). */
    sentence: () => hcSay(`band${Math.max(0, band)}`),
    async feel(pt, how) {
      const r = reading(field, pt, place);
      const changed = r.band !== band;
      band = r.band;
      thermo.set(r.heat, r.band);
      seeker.feel(r.band, how === 'arrive' || (changed && how === 'live'));
      peng.classList.toggle('on', r.band === 0);
      if (how === 'quiet' || !ctx.alive) return r;
      if (how === 'live') {
        if (changed && Date.now() - saidAt > LIVE_GAP_MS) { saidAt = Date.now(); bandSound(r.band); ctx.say(api.sentence()); }
        return r;
      }
      saidAt = Date.now();
      bandSound(r.band);
      await ctx.say(api.sentence());
      if (r.band === 0 && pengTurn++ % 2 === 0 && ctx.alive) { peng.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 500 }); await ctx.say(hcSay('penguin')); }
      return r;
    },
  };
  return api;
}
