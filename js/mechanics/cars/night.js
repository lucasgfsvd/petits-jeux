// Day and night in the car town. The town alternates on each opening
// (core/modes.js, key 'time'); the corner button shows the other one (🌙 by
// day, ☀️ by night) and switches in place, vehicles stay where they are.
// The night is drawn cheaply in CSS: a darker palette, glowing windows, lit
// street lamps with a pool of light, headlights, the moon and stars.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { nextOf, setNow } from '../../core/modes.js';
import { LAMPS, NIGHT_SKY } from '../../data/town.js';
import { timeLine } from '../../data/phrases-cars.js';

export const TIMES = [{ id: 'day', pic: '☀️' }, { id: 'night', pic: '🌙' }];

const GLOW = 'rgba(255, 241, 118, .55)';
useStyle('cars-night', `
.town, .t-road, .t-rail, .t-runway { transition: background-color .8s; }
.t-lamp { width: 6px; height: clamp(22px, 4.2vmin, 36px); background: #546e7a; border-radius: 3px; transform: translate(-50%, -100%); pointer-events: none; }
.t-lamp::after { content: ''; position: absolute; left: 50%; top: -7px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: #cfd8dc; transition: background .8s, box-shadow .8s; }
.t-sky { transform: translate(-50%, -50%); font-size: clamp(24px, 4.6vmin, 44px); line-height: 1; pointer-events: none; opacity: 0; transition: opacity .8s; }
.t-sky.moon { font-size: clamp(44px, 8.5vmin, 80px); }
.town.night { background-color: #2e4d3b; }
.town.night .t-river { background: repeating-linear-gradient(170deg, #1d3f66 0 18px, #234a75 18px 36px); }
.town.night .t-road { background-color: #3f4a52; }
.town.night .t-road.h::after, .town.night .t-road.v::after { border-color: #ffe082; }
.town.night .t-round { background: radial-gradient(#33553f 0 34%, #3f4a52 35% 100%); }
.town.night .t-runway { background-color: #1f2a30; box-shadow: inset 0 0 0 4px #4fc3f7; }
.town.night .t-runway::after { border-color: #ffe082; }
.town.night .t-bridge { border-color: #3e2723; }
.town.night .t-bld { filter: brightness(.92) drop-shadow(0 0 5px #ffe082) drop-shadow(0 0 14px rgba(255, 193, 7, .75)); }
.town.night .t-deco { filter: brightness(.55) saturate(.8); }
.town.night .t-lamp::after { background: #fff59d; box-shadow: 0 0 10px 5px rgba(255, 235, 59, .85); }
.town.night .t-lamp::before { content: ''; position: absolute; left: 50%; top: -7px; width: clamp(80px, 13vmin, 130px); aspect-ratio: 1;
  transform: translate(-50%, -38%); border-radius: 50%; background: radial-gradient(${GLOW}, transparent 66%); }
.town.night .t-sky { opacity: 1; }
.town.night .t-sky.twinkle { animation: t-twinkle 2.4s ease-in-out infinite; }
.town.night .t-sky.twinkle:nth-child(odd) { animation-delay: -1.2s; }
@keyframes t-twinkle { 50% { opacity: .35; transform: translate(-50%, -50%) scale(.8); } }
.town.night .roam.car::before { content: ''; position: absolute; top: 50%; right: 72%; width: 95%; height: 48%; transform: translateY(-50%);
  background: radial-gradient(ellipse at right center, ${GLOW}, transparent 70%); pointer-events: none; z-index: -1; }
.town.night .roam.car.flip::before, .town.night .roam.car.face-r::before { right: auto; left: 72%; background: radial-gradient(ellipse at left center, ${GLOW}, transparent 70%); }
`);

const pct = (n) => `${n}%`;

/** Street lamps (always there, lit at night) and the night sky (hidden by day). */
export function drawNightThings(town) {
  for (const [x, y] of LAMPS) town.append(h('span', { class: 't-lamp', style: { left: pct(x), top: pct(y) } }));
  for (const [e, x, y] of NIGHT_SKY) {
    town.append(h('span', { class: `t-sky ${e === '🌙' ? 'moon' : 'twinkle'}`, style: { left: pct(x), top: pct(y) } }, e));
  }
}

/**
 * Pick this opening's time, draw it, and put the switch in the corner.
 * onChange(timeId) is called now and after each switch. → the time id.
 */
export function startDayNight(ctx, townEl, onChange) {
  let now = nextOf(ctx, TIMES, 'time');
  const other = () => TIMES.find((t) => t !== now);
  const show = () => {
    townEl.classList.toggle('night', now.id === 'night');
    ctx.setCorner?.(other().pic, () => {
      now = other();
      setNow(ctx, now, 'time');
      sfx.tap();
      show();
      ctx.say(timeLine(now.id));
    });
    onChange(now.id);
  };
  show();
  return now.id;
}
