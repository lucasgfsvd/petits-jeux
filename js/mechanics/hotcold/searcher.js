// The searcher of "Chaud ou froid" (a puppy's nose, or a magnifying glass):
// it goes where the child drags or taps, and its body says the reading —
// shivering with icicles and snow puffs when cold, sweating when hot, steam
// when burning. It never takes a touch: the field under it does (hotcold.js).
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('hc-seek', `
.hc-seek { position: absolute; z-index: 5; width: 124px; height: 124px; translate: -50% -50%; pointer-events: none;
  transition: left .4s ease-in-out, top .4s ease-in-out; }
.hc-seek.drag { transition: none; }
.hc-pic { display: block; font-size: 100px; line-height: 124px; text-align: center; filter: drop-shadow(0 6px 4px rgba(0,0,0,.3)); }
.hc-seek.b0 .hc-pic { animation: hc-shiver .09s linear infinite alternate; }
@keyframes hc-shiver { from { translate: -4px 0; } to { translate: 4px 1px; } }
.hc-seek.b3 .hc-pic { animation: hc-hot .35s ease-in-out infinite alternate; }
@keyframes hc-hot { from { rotate: -7deg; } to { rotate: 7deg; scale: 1.06; } }
.hc-face { position: absolute; right: -16px; top: -14px; width: 62px; height: 62px; border-radius: 50%; background: #fff;
  display: grid; place-items: center; font-size: 46px; box-shadow: 0 3px 6px rgba(0,0,0,.25); }
.hc-ice { position: absolute; left: 18%; right: 18%; bottom: 4px; display: flex; justify-content: space-around;
  opacity: 0; transition: opacity .25s; }
.hc-ice i { width: 14px; height: 30px; background: linear-gradient(#e1f5fe, #4fc3f7); clip-path: polygon(0 0, 100% 0, 50% 100%); }
.hc-ice i:nth-child(2) { height: 40px; }
.hc-seek.b0 .hc-ice { opacity: 1; }
.hc-sweat { position: absolute; left: -10px; top: 6px; font-size: 38px; opacity: 0; transition: opacity .25s; }
.hc-seek.b2 .hc-sweat, .hc-seek.b3 .hc-sweat { opacity: 1; animation: hc-drip .7s ease-in infinite; }
@keyframes hc-drip { to { translate: -6px 26px; opacity: 0; } }
.hc-bit { position: absolute; left: 50%; top: 50%; pointer-events: none; font-size: 34px; line-height: 1; }
.hc-steam { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,.9); box-shadow: 0 0 10px #fff; }
`);

const FACES = ['🥶', '🙂', '😅', '🥵'];

/** One snowflake or one steam puff flying off the searcher. */
function bit(host, band) {
  const cold = band === 0;
  const el = h('span', { class: `hc-bit${cold ? '' : ' hc-steam'}` }, cold ? '❄️' : '');
  host.append(el);
  const dx = (Math.random() - 0.5) * 160;
  const dy = cold ? 40 + Math.random() * 60 : -90 - Math.random() * 60;
  el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${cold ? 1 : 1.8})`, opacity: 0 }],
  { duration: 900 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => el.remove();
}

/** pic: the searcher's picture (🐶 or 🔍). */
export function makeSearcher(pic) {
  const face = h('span', { class: 'hc-face' }, FACES[0]);
  const ice = h('span', { class: 'hc-ice' }, h('i'), h('i'), h('i'));
  const body = h('span', { class: 'hc-pic' }, pic);
  const el = h('div', { class: 'hc-seek b0', 'aria-hidden': 'true' }, body, ice, h('span', { class: 'hc-sweat' }, '💦'), face);
  let band = 0;
  return {
    el,
    /** Put it at x, y (% of the field); glide: slide there, else jump with the finger. */
    moveTo({ x, y }, glide) {
      el.classList.toggle('drag', !glide);
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
    },
    /** Show a reading: face, icicles or sweat; puffs: snow or steam flies off. */
    feel(b, puffs = false) {
      if (b !== band) {
        el.classList.replace(`b${band}`, `b${b}`);
        band = b;
        face.textContent = FACES[b];
        flash(face, 'hc-hop', 550);
      }
      if (puffs && (b === 0 || b === 3)) for (let i = 0; i < 5; i++) bit(el, b);
    },
  };
}
