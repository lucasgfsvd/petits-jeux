// A rain of stickers: the picture stickers of the album (icons/stickers/,
// js/data/stickers-packs.js) tumble down from the top, bounce once on the
// bottom of the screen with a little bell each, and fade. Calm: fewer,
// slower, no tumbling, no bounce.
import { h, sample } from '../ui.js';
import { useStyle } from '../style.js';
import { cheer } from '../celebrate-sounds.js';
import { stickerPacks } from '../../data/stickers-packs.js';
import { layerOn, run, calm, rand } from './kit.js';

useStyle('cel-rain', `
.cel-rain .stk { position: absolute; top: 0; left: 0; filter: drop-shadow(0 6px 6px rgba(0,0,0,.25)); }
`);

const ALL = stickerPacks.flatMap((p) => p.items);

export function stickerRain(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'rain');
  const W = layer.clientWidth || window.innerWidth;
  const H = layer.clientHeight || window.innerHeight;
  const n = quiet ? 8 : 18;
  sample(ALL, n).forEach((s, i) => {
    const size = Math.round(rand(80, 120));
    const img = h('img', { class: 'stk', src: s.img, alt: '', width: size, height: size, draggable: 'false' });
    layer.append(img);
    const x = ((i + rand(0.1, 0.9)) / n) * (W - size);
    const land = H - size - rand(0, H * 0.18);
    const delay = quiet ? i * 140 : rand(0, 700);
    const fall = quiet ? 1500 : rand(950, 1200);
    const spin = quiet ? 0 : rand(-200, 200);
    const frames = quiet ? [
      { transform: `translate(${x}px, ${-size}px)`, opacity: 0 },
      { transform: `translate(${x}px, ${land * 0.3}px)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x}px, ${land}px)`, opacity: 1, offset: 0.85 },
      { transform: `translate(${x}px, ${land}px)`, opacity: 0 },
    ] : [
      { transform: `translate(${x}px, ${-size - 20}px) rotate(0deg)`, easing: 'ease-in' },
      { transform: `translate(${x}px, ${land}px) rotate(${spin}deg)`, offset: 0.62, easing: 'ease-out' },
      { transform: `translate(${x}px, ${land - 70}px) rotate(${spin * 1.2}deg)`, offset: 0.76, easing: 'ease-in' },
      { transform: `translate(${x}px, ${land}px) rotate(${spin * 1.3}deg)`, opacity: 1, offset: 0.88 },
      { transform: `translate(${x}px, ${land}px) rotate(${spin * 1.3}deg) scale(.6)`, opacity: 0 },
    ];
    const total = quiet ? fall : fall / 0.62;
    img.animate(frames, { duration: total, delay, fill: 'both' });
    if (i < 12) cheer.plink((delay + (quiet ? total * 0.85 : fall)) / 1000);
  });
  return run(layer, quiet ? 2800 : 2950);
}
