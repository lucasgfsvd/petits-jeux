// How an item is drawn inside a card: emoji, colour blob, shape, digit, letter, word.
import { h } from './ui.js';
import { label } from './i18n.js';

export function shapeSvg(shape, fill = '#ff9800', stroke = '#5d4037') {
  return h('span', {
    class: 'shape',
    html: `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round">${shape.svg}</g></svg>`,
  });
}

const SHAPE_FILLS = ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc', '#ff7043'];

/** Draw `item` as `kind`. */
export function visual(item, kind = 'emoji') {
  switch (kind) {
    case 'color':
      return h('span', { class: `blob${item.id === 'white' ? ' blob-white' : ''}`, style: { background: item.hex } });
    case 'shape':
      return shapeSvg(item, SHAPE_FILLS[item.id.length % SHAPE_FILLS.length]);
    case 'number':
      return h('span', { class: 'glyph' }, String(item.n));
    case 'letter':
      return h('span', { class: 'glyph' }, item.ch);
    case 'word':
      return h('span', { class: 'word' }, label(item));
    case 'emoji-label':
      return h('span', { class: 'emo-wrap' }, h('span', { class: 'emo' }, item.e), h('span', { class: 'cap' }, label(item)));
    default:
      return h('span', { class: 'emo' }, item.e);
  }
}

/** n copies of an emoji laid out in a neat block (for counting). */
export function emojiGroup(e, n, cls = '') {
  return h('div', { class: `group ${cls}` }, ...Array.from({ length: n }, () => h('span', { class: 'emo-s' }, e)));
}
