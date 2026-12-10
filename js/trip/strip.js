// The trip on the home: a strip under the top bar with a dotted route and the
// little plane at the stop it has reached (trip/store.js).
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { tripState, STOPS } from './store.js';

useStyle('trip-strip', `
.trip { position: relative; height: 56px; margin: 0 4px 6px; border-radius: 28px; background: #e3f2fd; overflow: hidden; flex: none; }
.trip .route { position: absolute; left: 40px; right: 40px; top: 50%; border-top: 5px dotted #90caf9; }
.trip .plane { position: absolute; top: 50%; font-size: 40px; transform: translate(-50%, -55%); transition: left .8s; }
.trip .end { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 34px; }
`);

export function tripStrip() {
  const { stop } = tripState();
  return h('div', { class: 'trip', 'aria-hidden': 'true' },
    h('div', { class: 'route' }),
    h('span', { class: 'end' }, '🏝️'),
    h('span', { class: 'plane', style: { left: `calc(40px + (100% - 80px) * ${stop / STOPS})` } }, '✈️'));
}
