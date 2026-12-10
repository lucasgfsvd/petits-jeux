// The buttons inside the open drawer: whole outfits (with a little preview),
// hair and skin, or the items of one slot (worn ones are highlighted).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { skins, hairColors, hairStyles } from '../../data/dressup.js';
import { figureSvg } from './figure.js';
import { itemThumb } from './thumb.js';

useStyle('dressup-drawer', `
.dz-item { position: relative; height: 92px; border-radius: 18px; background: #fff; box-shadow: var(--shadow); font-size: 46px; line-height: 1;
  display: grid; place-items: center; overflow: hidden; }
.dz-item.on { outline: 5px solid var(--accent); }
.dz-item .band { position: absolute; left: 0; right: 0; bottom: 0; height: 12px; }
.dz-item svg.dz-thumb { width: 78px; height: 78px; filter: drop-shadow(0 0 1px #90a4ae) drop-shadow(0 0 1px #90a4ae); }
.dz-item.outfit { height: 150px; padding: 4px; }
.dz-item.outfit svg { height: 128px; width: auto; }
.dz-item.outfit .badge { position: absolute; top: 4px; right: 6px; font-size: 26px; }
.dz-swatch { width: 60px; height: 60px; border-radius: 50%; box-shadow: inset 0 -5px 0 rgba(0,0,0,.15); }
.dz-sep { grid-column: 1 / -1; height: 2px; background: #f8bbd0; margin: 2px 0; }
`);

const SKIN_WORD = { fr: 'la couleur de peau', ja: 'はだ の いろ' };

/** The look with an outfit put on (and its hair, if it has one). */
export function applyOutfit(look, o) {
  const color = o.hair?.color ? hairColors.find((c) => c.id === o.hair.color)?.hex : null;
  return { ...look, wear: { ...o.wear }, hair: { color: color || look.hair.color, style: o.hair?.style || look.hair.style } };
}

function button(content, onTap, extra = {}) {
  const b = h('button', { class: `dz-item ${extra.cls || ''}` }, content);
  if (extra.band) b.append(h('span', { class: 'band', style: { background: extra.band } }));
  b._tap = onTap; // wired by dressup.js: tap it, or drag it onto the character
  return b;
}

/** api: { wear(item), setLook(look, said), look() } */
export function drawer(tab, look, api, items, outfits) {
  if (tab === 'sets') {
    return outfits.map((o) => button(
      h('span', { html: figureSvg(applyOutfit(look, o)) }),
      () => api.setLook(applyOutfit(api.look(), o), word(o)),
      { cls: o.prize ? 'outfit prize' : 'outfit' },
    )).map((b, i) => { b.append(h('span', { class: 'badge' }, outfits[i].icon)); return b; });
  }
  if (tab === 'hair') {
    const sk = skins.map((c) => button(h('span', { class: 'dz-swatch', style: { background: c } }),
      () => { sfx.tap(); api.setLook({ ...api.look(), skin: c }, word(SKIN_WORD)); }, { cls: look.skin === c ? 'on' : '' }));
    const cols = hairColors.map((c) => button(h('span', { class: 'dz-swatch', style: { background: c.hex } }),
      () => api.setLook({ ...api.look(), hair: { ...api.look().hair, color: c.hex } }, word(c)), { cls: look.hair.color === c.hex ? 'on' : '' }));
    const styles = hairStyles.map((s) => button(s.icon,
      () => api.setLook({ ...api.look(), hair: { ...api.look().hair, style: s.id } }, word(s)), { cls: look.hair.style === s.id ? 'on' : '' }));
    return [...styles, h('div', { class: 'dz-sep' }), ...cols, h('div', { class: 'dz-sep' }), ...sk];
  }
  return items.filter((it) => it.slot === tab).map((it) => button(h('span', { html: itemThumb(it) }), () => api.wear(it), {
    cls: `${look.wear[it.slot] === it.id ? 'on' : ''}${it.prize ? ' prize' : ''}`,
  }));
}
