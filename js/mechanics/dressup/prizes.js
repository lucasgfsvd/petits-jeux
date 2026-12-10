// The outfits won in the sticker album (a full page, js/album/prizes.js)
// come first in the dress-up drawers: the outfit in ⭐, its new clothes in
// their own drawers (drawer.js gives won things a gold rim).
import { useStyle } from '../../core/style.js';
import { items, outfits } from '../../data/dressup.js';
import { prizeItems } from '../../data/dressup-prizes.js';
import { wonPrizes } from '../../album/prizes.js';

useStyle('dressup-prize', `
.dz-item.prize { box-shadow: 0 0 0 5px #ffc107, var(--shadow); }
`);

/** { items, outfits } the child has now: the won ones first, newest first. */
export function wardrobe() {
  const won = wonPrizes('outfit').map((p) => p.outfit).reverse();
  const ids = new Set(won.flatMap((o) => Object.values(o.wear)));
  return { items: [...prizeItems.filter((it) => ids.has(it.id)), ...items], outfits: [...won, ...outfits] };
}
