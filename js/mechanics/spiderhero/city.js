// The city of "Super Araignée", drawn in CSS: a sunny sky with clouds,
// colourful buildings with rows of windows and rooftops (a water tower, an
// antenna), a street with the townspeople waiting for what was taken from
// them, and the little police van where the wrapped-up thieves go.
// Nothing here takes a touch of its own: the whole city is the play field
// (spiderhero/play.js), every touch moves the hero.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('sh-city', `
.game.spiderhero .stage { padding-top: 0; }
.sh-city { position: relative; flex: 1; align-self: stretch; min-height: 0; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#7fd3ff, #c9efff 70%); touch-action: none; user-select: none; -webkit-user-select: none; }
.sh-sun { position: absolute; right: 7%; top: 6%; width: 11vmin; aspect-ratio: 1; border-radius: 50%; pointer-events: none;
  background: radial-gradient(#fff9c4, #ffe066 60%, #ffd54f); box-shadow: 0 0 40px 14px rgba(255,236,120,.55); }
.sh-cloud { position: absolute; width: 16vmin; height: 5vmin; border-radius: 5vmin; background: #fff; opacity: .9; pointer-events: none; }
.sh-cloud::before { content: ''; position: absolute; left: 22%; top: -55%; width: 45%; height: 110%; border-radius: 50%; background: #fff; }
.sh-bld { position: absolute; bottom: 14%; pointer-events: none; border-radius: 10px 10px 0 0;
  background-color: var(--c); box-shadow: inset -10px 0 0 rgba(0,0,0,.08); }
.sh-bld::before { content: ''; position: absolute; inset: 7% 11% 4%; border-radius: 4px;
  background: repeating-linear-gradient(90deg, transparent 0 8%, var(--c) 8% 20%), repeating-linear-gradient(transparent 0 7%, var(--c) 7% 16%), #fff6c9; }
.sh-roof { position: absolute; left: 50%; bottom: 100%; translate: -50% 0; line-height: 1; font-size: 6vmin; }
.sh-tower { width: 7vmin; height: 7vmin; background: linear-gradient(#a1887f 0 70%, transparent 70%); border-radius: 40% 40% 0 0; }
.sh-tower::after { content: ''; position: absolute; left: 15%; right: 15%; bottom: 0; height: 30%;
  background: repeating-linear-gradient(90deg, #6d4c41 0 2px, transparent 2px 10px); }
.sh-antenna { width: 4px; height: 9vmin; background: #616161; }
.sh-antenna::before { content: ''; position: absolute; left: -2vmin; right: -2vmin; top: 25%; height: 4px; background: #616161; }
.sh-street { position: absolute; left: 0; right: 0; bottom: 0; height: 14%; pointer-events: none;
  background: linear-gradient(#bdbdbd 0 16%, #757575 16%); }
.sh-street::after { content: ''; position: absolute; left: 0; right: 0; top: 58%; height: 6%;
  background: repeating-linear-gradient(90deg, #fff 0 5%, transparent 5% 10%); opacity: .8; }
.sh-folk { position: absolute; bottom: 4%; translate: -50% 0; font-size: clamp(44px, 8vmin, 70px); line-height: 1; pointer-events: none; z-index: 4; }
.sh-folk .sh-sad { position: absolute; right: -24%; top: -18%; font-size: .45em; }
.sh-folk.happy { animation: sh-hop .45s ease-in-out 4 alternate; }
@keyframes sh-hop { to { translate: -50% -26%; } }
.sh-van { position: absolute; right: 2%; bottom: 3%; z-index: 4; pointer-events: none; display: grid; justify-items: center; }
.sh-van-car { font-size: clamp(64px, 12vmin, 104px); line-height: 1; transform: scaleX(-1); }
.sh-van.bump .sh-van-car { animation: sh-bump .35s ease-out; }
@keyframes sh-bump { 40% { transform: scaleX(-1) translateY(-14%) scale(1.08); } }
.sh-van.go { animation: sh-go 1.4s ease-in forwards; }
@keyframes sh-go { 20% { translate: 6% 0; } to { translate: 160% 0; } }
.sh-jail { display: flex; gap: 2px; min-height: 4.4vmin; font-size: 4.2vmin; line-height: 1; }
`);

// [left %, width vmin, height %, colour, roof]
const BUILDINGS = [
  [-2, 22, 52, '#f48fb1', 'tower'], [15, 18, 66, '#80cbc4', ''], [30, 21, 44, '#ffcc80', 'antenna'],
  [46, 17, 72, '#9fa8da', ''], [60, 22, 50, '#a5d6a7', 'tower'], [76, 18, 62, '#ce93d8', 'antenna'], [90, 20, 40, '#ffab91', ''],
];

/** Draw the city into stage → { el, folk(emojis) → els, van: { el, add(), go() } } */
export function makeCity(stage) {
  const el = h('div', { class: 'sh-city', 'data-no-ripple': '' }, // every touch moves the hero
    h('div', { class: 'sh-sun' }),
    h('div', { class: 'sh-cloud', style: { left: '12%', top: '10%' } }),
    h('div', { class: 'sh-cloud', style: { left: '58%', top: '17%' } }),
    ...BUILDINGS.map(([x, w, ht, c, roof]) => h('div', { class: 'sh-bld', style: { left: `${x}%`, width: `${w}vmin`, height: `${ht}%`, '--c': c } },
      roof ? h('div', { class: `sh-roof sh-${roof}` }) : null)),
    h('div', { class: 'sh-street' }));
  const jail = h('div', { class: 'sh-jail' });
  const van = h('div', { class: 'sh-van' }, jail, h('div', { class: 'sh-van-car' }, '🚓'));
  el.append(van);
  stage.append(el);
  return {
    el,
    /** The townspeople waiting on the street, one per thief, from the left. */
    folk(emojis) {
      return emojis.map((e, i) => {
        const f = h('div', { class: 'sh-folk', style: { left: `${8 + (i * 66) / Math.max(1, emojis.length - 1)}%` } }, e, h('span', { class: 'sh-sad' }, '💧'));
        el.append(f);
        return f;
      });
    },
    van: {
      el: van,
      /** One more thief in the van: a little web ball on its roof, and a bump. */
      add() {
        jail.append(h('span', {}, '🕸️'));
        van.classList.remove('bump');
        void van.offsetWidth;
        van.classList.add('bump');
      },
      go: () => van.classList.add('go'),
    },
  };
}
