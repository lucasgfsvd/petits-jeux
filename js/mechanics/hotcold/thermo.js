// The big thermometer of "Chaud ou froid": what the searcher feels, shown
// with the sound off. The red line rises and changes colour (blue, yellow,
// orange, red); on top a snowman that melts, then a smiling sun, then fire.
// Touching it says the reading again.
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';

useStyle('hc-thermo', `
.hc-thermo { position: absolute; right: 10px; top: 6px; bottom: calc(var(--safe-bottom) + 12px); width: 118px; z-index: 6;
  display: flex; flex-direction: column; align-items: center; padding: 8px 0 10px; border-radius: 48px;
  background: rgba(255,255,255,.88); border: 4px solid #fff; box-shadow: var(--shadow); --hc-c: #42a5f5; }
.hc-thermo.b1 { --hc-c: #ffca28; } .hc-thermo.b2 { --hc-c: #ff9800; } .hc-thermo.b3 { --hc-c: #f4511e; }
.hc-top { font-size: 66px; line-height: 1; height: 76px; transition: scale .3s; transform-origin: 50% 100%; }
.hc-thermo.b1 .hc-top { scale: 1 .82; }
.hc-thermo.b3 .hc-top { animation: hc-flick .3s ease-in-out infinite alternate; }
@keyframes hc-flick { from { scale: 1; } to { scale: 1.12 .94; } }
.hc-tube { position: relative; flex: 1; width: 42px; margin-top: 6px; overflow: hidden; border-radius: 22px 22px 0 0;
  background: #e3f2fd; border: 5px solid #90a4ae; border-bottom: 0; }
.hc-tube::before { content: '🔥'; position: absolute; top: 2px; left: 0; right: 0; text-align: center; font-size: 22px; opacity: .55; }
.hc-merc { position: absolute; left: 0; right: 0; bottom: 0; height: 10%; background: var(--hc-c);
  transition: height .22s ease-out, background-color .3s; box-shadow: inset 6px 0 0 rgba(255,255,255,.35); }
.hc-bulb { width: 86px; height: 86px; margin-top: -8px; border-radius: 50%; background: var(--hc-c); border: 5px solid #90a4ae;
  display: grid; place-items: center; font-size: 34px; transition: background-color .3s; box-shadow: inset -8px -8px 0 rgba(0,0,0,.12); }
.hc-thermo.b3 .hc-bulb { animation: hc-throb .5s ease-in-out infinite alternate; }
/* shared by the pieces of hotcold: a quick hop */
.hc-hop { animation: hc-hop .5s ease-out; }
@keyframes hc-hop { 35% { translate: 0 -18px; scale: 1.12; } 70% { translate: 0 0; scale: .96; } }
@keyframes hc-throb { to { scale: 1.1; box-shadow: 0 0 22px #ff7043, inset -8px -8px 0 rgba(0,0,0,.12); } }
`);

const TOPS = ['☃️', '⛄', '🌞', '🔥'];
const BULB = ['❄️', '', '', '♨️'];

/** say: () → the sentence of the current reading (said when touched). */
export function makeThermo(say) {
  const top = h('span', { class: 'hc-top' }, TOPS[0]);
  const merc = h('span', { class: 'hc-merc' });
  const bulb = h('span', { class: 'hc-bulb' }, BULB[0]);
  const el = h('button', { class: 'hc-thermo b0', 'aria-label': 'thermometer' }, top, h('span', { class: 'hc-tube' }, merc), bulb);
  speakable(el, say);
  let band = 0;
  return {
    el,
    /** heat 0…1 (how high the line goes), band 0…3 (cold, tepid, hot, burning). */
    set(heat, b) {
      merc.style.height = `${Math.round(8 + heat * heat * 92)}%`; // squared: cold stays low
      if (b === band) return;
      el.classList.replace(`b${band}`, `b${b}`);
      band = b;
      top.textContent = TOPS[b];
      bulb.textContent = BULB[b];
      flash(top, 'hc-hop', 550);
    },
  };
}
