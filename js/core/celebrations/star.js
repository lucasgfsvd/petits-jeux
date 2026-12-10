// The first celebration: a giant star spins in, confetti rains, a fanfare.
// (The old bigWin of core/celebrate.js, kept inside a layer so every bit
// is gone when it ends.) Calm: the star only grows in and fades, no rain.
import { h, pickOne } from '../ui.js';
import { sfx } from '../sfx.js';
import { useStyle } from '../style.js';
import { layerOn, run, calm, rand } from './kit.js';

useStyle('cel-star', `
.cel-star .bit { position: absolute; top: -50px; font-size: 44px; }
.cel-star .star { position: absolute; inset: 0; display: grid; place-items: center; font-size: min(60vw, 60vh); }
`);

const BITS = ['⭐', '✨', '🎉', '🌟', '💫', '🎈', '❤️', '🍬'];

export function starBurst(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'star');
  const H = layer.clientHeight || window.innerHeight;
  const W = layer.clientWidth || window.innerWidth;
  sfx.fanfare();
  for (let i = 0; i < (quiet ? 0 : 40); i++) {
    const b = h('span', { class: 'bit' }, pickOne(BITS));
    b.style.left = `${rand(0, W)}px`;
    layer.append(b);
    b.animate([
      { transform: 'translateY(0) rotate(0deg)' },
      { transform: `translateY(${H + 100}px) rotate(${rand(-360, 360)}deg)` },
    ], { duration: rand(1500, 2300), delay: rand(0, 450), easing: 'ease-in', fill: 'both' });
  }
  const star = h('div', { class: 'star' }, '⭐');
  layer.append(star);
  star.animate(quiet ? [
    { transform: 'scale(.7)', opacity: 0 },
    { transform: 'scale(1)', opacity: 1, offset: 0.35 },
    { transform: 'scale(1)', opacity: 1, offset: 0.8 },
    { transform: 'scale(1)', opacity: 0 },
  ] : [
    { transform: 'scale(0) rotate(-180deg)', opacity: 0 },
    { transform: 'scale(1.1) rotate(10deg)', opacity: 1, offset: 0.3 },
    { transform: 'scale(1) rotate(0)', opacity: 1, offset: 0.45 },
    { transform: 'scale(1)', opacity: 1, offset: 0.85 },
    { transform: 'scale(1.3)', opacity: 0 },
  ], { duration: 2400, easing: 'ease-out', fill: 'both' });
  return run(layer, 2600);
}
