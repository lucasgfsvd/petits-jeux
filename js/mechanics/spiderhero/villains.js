// The silly little thieves of "Super Araignée": an emoji (or the green slime
// drawn in CSS: a wobbly blob with googly eyes) holding what it took, in the
// "which hat?" rounds a coloured hat. They wander slowly about the city
// (step(dt): a gentle drift that turns now and then and bounces off the
// edges); the hero catches them (spiderhero/capture.js wraps them in a web).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('sh-villain', `
.sh-vil { position: absolute; left: 0; top: 0; z-index: 10; width: clamp(96px, 15vmin, 130px); aspect-ratio: 1; pointer-events: auto; border-radius: 50%;
  display: grid; place-items: center; }
.sh-vil-body { position: relative; display: grid; place-items: center; width: 100%; height: 100%; animation: sh-walk .5s ease-in-out infinite alternate; }
@keyframes sh-walk { from { rotate: -7deg; translate: 0 0; } to { rotate: 7deg; translate: 0 -6%; } }
.sh-vil-face { font-size: clamp(60px, 10vmin, 88px); line-height: 1; }
.sh-vil-loot { position: absolute; right: -6%; top: -4%; font-size: clamp(32px, 5.4vmin, 48px); line-height: 1; animation: sh-loot .7s ease-in-out infinite alternate; }
@keyframes sh-loot { to { translate: 0 -12%; rotate: 10deg; } }
.sh-slime { width: 74%; height: 62%; margin-top: 18%; border-radius: 50% 50% 42% 42% / 64% 64% 36% 36%; position: relative;
  background: radial-gradient(circle at 35% 30%, #ccff90 0 12%, #76ff03 13% 40%, #43a047 100%); box-shadow: inset 0 -8px 0 rgba(0,0,0,.12);
  animation: sh-squish .6s ease-in-out infinite alternate; }
@keyframes sh-squish { to { scale: 1.08 .92; } }
.sh-slime i { position: absolute; top: 22%; width: 24%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 60% 60%, #212121 0 32%, #fff 34%); }
.sh-slime i:nth-child(1) { left: 22%; } .sh-slime i:nth-child(2) { right: 22%; }
.sh-slime b { position: absolute; left: 36%; right: 36%; top: 58%; height: 12%; border-radius: 0 0 50% 50%; background: #1b5e20; }
.sh-hat { position: absolute; left: 50%; top: -2%; translate: -50% 0; width: 52%; height: 24%; z-index: 2; }
.sh-hat::before { content: ''; position: absolute; left: 20%; right: 20%; top: 0; bottom: 30%; border-radius: 30% 30% 4px 4px; background: var(--hc);
  box-shadow: inset 0 -5px 0 rgba(0,0,0,.25); }
.sh-hat::after { content: ''; position: absolute; left: 0; right: 0; bottom: 18%; height: 18%; border-radius: 6px; background: var(--hc);
  box-shadow: 0 2px 0 rgba(0,0,0,.3); }
.sh-vil.dodge .sh-vil-body { animation: sh-dodge .5s ease-out; }
@keyframes sh-dodge { 30% { translate: 0 -30%; rotate: 20deg; } }
.sh-vil.wanted::before { content: ''; position: absolute; inset: -10%; border-radius: 50%;
  background: radial-gradient(closest-side, #fff59d 0 50%, rgba(255,235,59,.85) 66%, rgba(255,235,59,0)); animation: sh-glow .7s ease-in-out infinite alternate; }
@keyframes sh-glow { from { opacity: .55; scale: .88; } to { opacity: 1; scale: 1.08; } }
`);

/** The villain's look (face + loot + hat), without position: also the picture bubble's. */
export function villainArt(kind, hat) {
  const face = kind.art === 'slime'
    ? h('div', { class: 'sh-slime' }, h('i'), h('i'), h('b'))
    : h('span', { class: 'sh-vil-face' }, kind.art);
  return h('div', { class: 'sh-vil-body' },
    hat ? h('div', { class: 'sh-hat', style: { '--hc': hat.c } }) : null,
    face, h('span', { class: 'sh-vil-loot' }, kind.loot.e));
}

/**
 * A thief at (x, y) px of the city. speed: px per second.
 * → { el, kind, hat, x, y, step(dt, box), draw(), dodge(from) }
 */
export function makeVillain(city, kind, hat, { x, y, speed }) {
  const el = h('div', { class: 'sh-vil', 'data-villain': kind.id }, villainArt(kind, hat));
  city.append(el);
  const v = { el, kind, hat, x, y, speed, a: Math.random() * Math.PI * 2, boost: 0, caught: false };

  /** box: { l, r, t, b } in px — where thieves may go. */
  v.step = (dt, box) => {
    if (v.caught) return;
    v.a += (Math.random() - 0.5) * 2.4 * dt;
    const sp = v.speed * (1 + v.boost * 3);
    v.boost = Math.max(0, v.boost - dt * 1.5);
    v.x += Math.cos(v.a) * sp * dt;
    v.y += Math.sin(v.a) * sp * dt;
    if (v.x < box.l || v.x > box.r) { v.a = Math.PI - v.a; v.x = Math.min(box.r, Math.max(box.l, v.x)); }
    if (v.y < box.t || v.y > box.b) { v.a = -v.a; v.y = Math.min(box.b, Math.max(box.t, v.y)); }
  };

  // the `translate` property, so a glowing hint (a transform: scale) never moves it
  v.draw = () => { el.style.translate = `calc(${v.x}px - 50%) calc(${v.y}px - 50%)`; };

  /** "Not me!": hop aside, away from the point. */
  v.dodge = (from) => {
    v.a = Math.atan2(v.y - from.y, v.x - from.x);
    v.boost = 1;
    el.classList.remove('dodge');
    void el.offsetWidth;
    el.classList.add('dodge');
  };
  v.draw();
  return v;
}
