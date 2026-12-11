// What the food goes in: bowl, pot, blender, pan, glass, soup plate — each a
// drawn container with a fill (its level and colour) and the bits floating
// in it (emoji of what was added). Placed in the room with kit.js put().
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { rw } from '../../data/recipes.js';

useStyle('recipe-vessels', `
.rc-v { position: relative; overflow: hidden; display: block; }
.rc-v .rc-fill { position: absolute; left: 0; right: 0; bottom: 0; height: 0; background: var(--mix, #fff8e1);
  transition: height .5s, background-color 1s; }
.rc-v .rc-fill.swirl { background-image: repeating-conic-gradient(from var(--turn, 0deg) at 50% 50%, rgba(255,255,255,.25) 0 15deg, transparent 15deg 45deg); }
.rc-v .rc-bits { position: absolute; left: 8%; right: 8%; bottom: 12%; display: flex; flex-wrap: wrap-reverse; justify-content: center;
  align-content: flex-start; font-size: 6vmin; line-height: 1; transition: opacity .6s; pointer-events: none; }
.rc-v .rc-bits span { animation: rc-bob 1.6s ease-in-out infinite alternate; }
@keyframes rc-bob { to { transform: translateY(-4px) rotate(8deg); } }
.rc-bowl { width: 38vmin; height: 22vmin; border-radius: 10px 10px 50% 50% / 10px 10px 100% 100%;
  background: linear-gradient(#e3f2fd, #90caf9); box-shadow: inset 0 8px 0 rgba(255,255,255,.6), var(--shadow); }
.rc-pot { width: 38vmin; height: 26vmin; border-radius: 12px 12px 26px 26px; background: linear-gradient(#cfd8dc, #78909c);
  box-shadow: inset 0 8px 0 rgba(255,255,255,.4), var(--shadow); border-top: 8px solid #546e7a; }
.rc-blender { width: 20vmin; height: 32vmin; border-radius: 12px 12px 24px 24px; background: rgba(225,245,254,.75);
  border: 5px solid #b3e5fc; border-bottom: 5vmin solid #ef5350; box-shadow: var(--shadow); }
.rc-pan { width: 34vmin; height: 34vmin; border-radius: 50%; background: radial-gradient(#616161 0 60%, #424242 61%);
  box-shadow: 0 8px 0 #212121, var(--shadow); overflow: visible; }
.rc-pan::after { content: ''; position: absolute; left: 96%; top: 44%; width: 18vmin; height: 4vmin; border-radius: 2vmin; background: #3e2723; }
.rc-glass { width: 15vmin; height: 26vmin; border-radius: 6px 6px 18px 18px; background: rgba(225,245,254,.6); border: 5px solid #b3e5fc; box-shadow: var(--shadow); overflow: visible; }
.rc-soupbowl { width: 32vmin; height: 16vmin; border-radius: 8px 8px 50% 50% / 8px 8px 100% 100%; background: linear-gradient(#fff, #ffe0b2);
  border-top: 6px solid #ff8a65; box-shadow: var(--shadow); }
.rc-v.tilt { transition: rotate .4s; rotate: -35deg; }
`);

/** A container. level: 0…1 how full; mix: fill colour; bits: emoji inside. */
export function vessel(kind, { level = 0, mix = null, bits = [] } = {}) {
  const fill = h('div', { class: 'rc-fill' });
  const bitsEl = h('div', { class: 'rc-bits' });
  const el = speakable(h('div', { class: `rc-v rc-${kind}` }, fill, bitsEl), word(rw[kind]));
  const v = {
    el,
    fill,
    kind,
    level,
    setLevel(x) { v.level = Math.min(1, x); fill.style.height = `${Math.round(v.level * (kind === 'pan' ? 0 : 78))}%`; },
    setMix(c) { if (c) fill.style.setProperty('--mix', c); },
    addBit(e) {
      if (!e || bitsEl.children.length >= 9) return;
      bitsEl.append(h('span', { style: { animationDelay: `${-Math.random() * 1.6}s` } }, e));
    },
    /** 0 = the bits as they are, 1 = all blended into the fill. */
    blend(x) { bitsEl.style.opacity = String(1 - x); },
  };
  v.setLevel(level);
  v.setMix(mix);
  bits.forEach((b) => v.addBit(b));
  return v;
}
