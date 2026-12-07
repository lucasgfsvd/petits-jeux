// Music notes (♪ ♫) flying out of a struck xylophone bar, in the bar's colour.
import { useStyle } from '../../core/style.js';

useStyle('piano-fly', `
.xfly { position: absolute; z-index: 5; pointer-events: none; font-size: clamp(34px, 6vmin, 54px); font-weight: 800;
  color: var(--c); text-shadow: 0 0 3px #fff, 0 0 3px #fff, 0 3px 0 rgba(0,0,0,.25); transform: translate(-50%, -50%); }
`);

const GLYPHS = ['♪', '♫', '♩', '♬'];

/** Send one or two notes up out of `bar`; `layer` is the positioned parent. */
export function flyNotes(layer, bar, color) {
  const lr = layer.getBoundingClientRect();
  const br = bar.getBoundingClientRect();
  const n = Math.random() < 0.5 ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'xfly';
    s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    s.style.setProperty('--c', color);
    s.style.left = `${br.left - lr.left + br.width / 2}px`;
    s.style.top = `${br.top - lr.top + 20}px`;
    layer.append(s);
    const dx = (Math.random() - 0.5) * 120;
    const rot = (Math.random() - 0.5) * 50;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% - 70px)) scale(1.2) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% - 170px)) scale(1) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 1000 + i * 200, delay: i * 90, easing: 'ease-out' }).onfinish = () => s.remove();
  }
}
