// The plate a dish is built on, in its four modes (see js/data/kitchen.js):
// 'stack' piles layers up, 'flat' scatters toppings on a pizza (or in a bowl)
// where they land, 'pieces' makes sushi pieces and tops them, 'skewer' slides
// fruit onto a stick. The newer looks are in looks.js.
import { h, randInt } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import './looks.js';

useStyle('kitchen-plate', `
.k-plate { position: relative; width: min(46vw, 420px); aspect-ratio: 1.15; display: flex; align-items: flex-end; justify-content: center; }
.k-plate::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 24%; border-radius: 50%;
  background: radial-gradient(#fff 55%, #e0e0e0 56%, #fafafa 70%); box-shadow: 0 8px 0 rgba(0,0,0,.12); }
.k-stack { position: relative; display: flex; flex-direction: column-reverse; align-items: center; width: 62%; margin-bottom: 9%; transform-origin: bottom; }
.k-layer { width: 100%; animation: k-drop .35s ease-out; flex: none; }
.k-tops { display: flex; justify-content: center; gap: 2px; font-size: 38px; line-height: 1; margin-bottom: -6px; animation: k-drop .35s ease-out; }
@keyframes k-drop { from { transform: translateY(-60px); opacity: .2; } }
.k-bun-bottom { height: 26px; background: #e0a75e; border-radius: 6px 6px 22px 22px; }
.k-bun-top { height: 58px; border-radius: 120px 120px 10px 10px; background:
  radial-gradient(ellipse 4px 7px at 25% 40%, #fff8e1 90%, transparent), radial-gradient(ellipse 4px 7px at 50% 25%, #fff8e1 90%, transparent),
  radial-gradient(ellipse 4px 7px at 72% 45%, #fff8e1 90%, transparent), radial-gradient(ellipse 4px 7px at 40% 60%, #fff8e1 90%, transparent),
  linear-gradient(#f5bd6b, #e09a45); }
.k-patty { height: 28px; background: #6d3b1f; border-radius: 14px; box-shadow: inset 0 -5px 0 #4e2a14; }
.k-cheese { height: 11px; width: 106%; background: #ffca28; border-radius: 3px; position: relative; }
.k-cheese::after { content: ''; position: absolute; left: 18%; top: 9px; border: 9px solid transparent; border-top: 12px solid #ffca28; }
.k-salad { height: 15px; width: 108%; background: #7cb342; border-radius: 10px 10px 4px 4px; box-shadow: inset 0 4px 0 #9ccc65; }
.k-tomato { height: 13px; width: 92%; background: #e53935; border-radius: 7px; box-shadow: inset 0 3px 0 #ef9a9a; }
.k-onion { height: 9px; width: 88%; background: #f3e5f5; border: 3px solid #ba68c8; border-radius: 8px; }
.k-pickle { height: 9px; width: 80%; background: repeating-linear-gradient(90deg, #689f38 0 10px, #8bc34a 10px 14px); border-radius: 6px; }
.k-egg { height: 18px; width: 96%; border-radius: 12px; background: radial-gradient(circle at 50% 50%, #ffb300 0 12px, #fff 13px); }
.k-sponge { height: 36px; background: #f6d38b; border-radius: 8px; box-shadow: inset 0 -4px 0 #e6b96a; }
.k-choco { height: 22px; background: #5d4037; border-radius: 6px; }
.k-cream { height: 18px; width: 104%; background: #fffdf5; border-radius: 12px; box-shadow: 0 2px 0 #eee; }
.k-scoop { height: 74px; width: 76%; border-radius: 50% 50% 44% 44%; margin-bottom: -20px; box-shadow: inset 0 -8px 0 rgba(0,0,0,.08); }
.k-scoop-vanilla { background: #fff3c4; } .k-scoop-choco { background: #6d4c41; }
.k-scoop-strawberry { background: #f48fb1; } .k-scoop-mint { background: #a5d6a7; }
.k-cone { width: 56%; height: 120px; clip-path: polygon(0 0, 100% 0, 50% 100%); background:
  repeating-linear-gradient(45deg, #d7a15c 0 10px, #c48a42 10px 12px), #d7a15c; }
.k-pizza { position: relative; width: 82%; aspect-ratio: 1; border-radius: 50%; margin-bottom: 3%; background: #f3d19c; border: 14px solid #e0a75e; box-sizing: border-box; }
.k-pizza .ov { position: absolute; inset: 4%; border-radius: 50%; animation: k-fade .4s; }
.k-sauce { background: radial-gradient(#e64a19, #d84315); }
.k-mozza { background: radial-gradient(circle at 30% 35%, #fff8e1 0 9%, transparent 10%), radial-gradient(circle at 62% 30%, #fff8e1 0 8%, transparent 9%),
  radial-gradient(circle at 45% 62%, #fff8e1 0 10%, transparent 11%), radial-gradient(circle at 72% 66%, #fff8e1 0 8%, transparent 9%),
  radial-gradient(circle at 25% 70%, #fff8e1 0 7%, transparent 8%); }
@keyframes k-fade { from { opacity: 0; } }
.k-top { position: absolute; font-size: 36px; transform: translate(-50%, -50%); animation: k-drop .3s; }
.k-board { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; width: 96%; min-height: 46%; margin-bottom: 10%;
  padding: 14px; border-radius: 18px; background: repeating-linear-gradient(90deg, #c8a165 0 26px, #bd9558 26px 28px); box-shadow: 0 8px 0 rgba(0,0,0,.15); position: relative; z-index: 1; }
.k-piece { position: relative; width: 74px; height: 72px; display: flex; flex-direction: column; justify-content: flex-end; animation: k-drop .3s; }
.k-rice { height: 40px; border-radius: 20px; background: radial-gradient(circle at 30% 40%, #eee 0 3px, transparent 4px) 0 0/12px 10px, #fff; box-shadow: 0 3px 0 #ddd; }
.k-slice { height: 30px; border-radius: 16px 16px 8px 8px; margin-bottom: -10px; position: relative; z-index: 1; animation: k-drop .3s; }
.k-salmon { background: repeating-linear-gradient(120deg, #ff8a65 0 9px, #ffccbc 9px 12px); }
.k-tuna { background: #e53935; }
.k-omelette { background: #ffd54f; box-shadow: inset 0 0 0 0 #000; }
.k-omelette::after { content: ''; position: absolute; left: 40%; width: 20%; top: 0; bottom: -14px; background: #263238; }
.k-shrimp { background: repeating-linear-gradient(90deg, #ff8a80 0 10px, #ffccbc 10px 14px); }
.k-cucumber { background: radial-gradient(circle, #c5e1a5 0 30%, #33691e 32%); border-radius: 50%; height: 34px; }
.k-avocado { background: linear-gradient(#c0ca33, #8bc34a); }
`);

/** Build the plate for `dish`; add(ing, point, tapped) puts an ingredient on it. */
export function makePlate(dish) {
  const el = h('div', { class: 'k-plate' });
  const counts = new Map();
  let content;
  let pieces = [];

  if (dish.mode === 'flat') {
    content = h('div', { class: `k-pizza${dish.base ? ` k-${dish.base}` : ''}` });
  } else if (dish.mode === 'skewer') {
    content = h('div', { class: 'k-skewer' });
  } else if (dish.mode === 'pieces') {
    content = h('div', { class: 'k-board' });
  } else {
    content = h('div', { class: 'k-stack' });
    if (dish.base === 'cone') content.append(h('div', { class: 'k-cone' }));
  }
  el.append(content);

  const count = (ing) => counts.set(ing.id, (counts.get(ing.id) || 0) + 1);
  const layers = () => content.querySelectorAll('.k-layer, .k-tops').length;

  function addStack(ing) {
    if (layers() >= 13) return false;
    if (ing.topping) {
      let row = content.lastElementChild;
      if (!row?.classList.contains('k-tops') || row.children.length >= 5) { row = h('div', { class: 'k-tops' }); content.append(row); }
      row.append(h('span', {}, ing.icon));
    } else if (ing.layer === 'bun') {
      const first = !content.querySelector('.k-bun-bottom');
      content.append(h('div', { class: `k-layer ${first ? 'k-bun-bottom' : 'k-bun-top'}` }));
    } else if (ing.layer.startsWith('scoop')) {
      content.append(h('div', { class: `k-layer k-scoop k-${ing.layer}` }));
    } else {
      content.append(h('div', { class: `k-layer k-${ing.layer}` }));
    }
    const n = layers();
    content.style.transform = n > 7 ? `scale(${Math.max(0.6, 7 / n)})` : '';
    return true;
  }

  function addFlat(ing, point, tapped) {
    if (ing.layer) {
      if (content.querySelector(`.k-${ing.layer}`)) return true;
      const ov = h('div', { class: `ov k-${ing.layer}` });
      const tops = content.querySelector('.k-top');
      if (tops) content.insertBefore(ov, tops); else content.append(ov);
      return true;
    }
    if (content.querySelectorAll('.k-top').length >= 24) return false;
    const r = content.getBoundingClientRect();
    let x = tapped ? randInt(25, 75) : ((point.x - r.left) / r.width) * 100;
    let y = tapped ? randInt(25, 75) : ((point.y - r.top) / r.height) * 100;
    const d = Math.hypot(x - 50, y - 50);
    if (d > 36) { x = 50 + ((x - 50) * 36) / d; y = 50 + ((y - 50) * 36) / d; }
    content.append(h('span', { class: 'k-top', style: { left: `${x}%`, top: `${y}%` } }, ing.icon));
    return true;
  }

  function addPiece(ing, point) {
    if (ing.base) {
      if (pieces.length >= 6) return false;
      const piece = h('div', { class: 'k-piece' }, h('div', { class: 'k-rice' }));
      content.append(piece);
      pieces.push(piece);
      return true;
    }
    const free = pieces.filter((p) => !p.querySelector('.k-slice'));
    if (!free.length) return false;
    const near = free.reduce((best, p) => {
      const r = p.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - point.x);
      return !best || d < best.d ? { p, d } : best;
    }, null).p;
    const slice = ing.layer ? h('div', { class: `k-slice k-${ing.layer}` }) : h('div', { class: 'k-slice k-emoji' }, ing.icon);
    near.insertBefore(slice, near.firstChild);
    return true;
  }

  function addSkewer(ing) {
    if (content.children.length >= 7) return false;
    content.append(h('span', { class: 'k-fruit' }, ing.icon));
    return true;
  }

  return {
    el,
    content,
    counts,
    isEmpty: () => counts.size === 0,
    /** Returns false (and changes nothing) when it can't go on. */
    add(ing, point, tapped = false) {
      const ok = dish.mode === 'flat' ? addFlat(ing, point, tapped)
        : dish.mode === 'pieces' ? addPiece(ing, point)
          : dish.mode === 'skewer' ? addSkewer(ing) : addStack(ing);
      if (ok) count(ing);
      return ok;
    },
    /** In pieces mode a topping needs rice first. */
    needsBase: (ing) => dish.mode === 'pieces' && !ing.base && !pieces.some((p) => !p.querySelector('.k-slice')),
  };
}
