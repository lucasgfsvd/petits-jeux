// How an ingredient looks in a bowl or on a ticket: its emoji, or a colour blob.
import { h } from '../../core/ui.js';

export function iconOf(ing) {
  if (typeof ing.icon === 'string') return h('span', { class: 'k-ico' }, ing.icon);
  const bg = ing.icon.stripes
    ? `repeating-linear-gradient(120deg, ${ing.icon.swatch} 0 8px, #ffe0d6 8px 11px)`
    : ing.icon.swatch;
  return h('span', { class: 'k-ico k-swatch', style: { background: bg } });
}
