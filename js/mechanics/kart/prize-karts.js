// The karts won in the sticker album (a full page, js/album/prizes.js) join
// the six karts of the race: in the kart choice (with a gold rim) and among
// the rivals.
import { useStyle } from '../../core/style.js';
import { wonPrizes } from '../../album/prizes.js';
import { KARTS, kartTile } from './menus.js';

useStyle('kart-prize', `
.kart-driver.prize { border-color: #ffc107; box-shadow: 0 0 0 5px #fff3c4, var(--shadow); }
`);

/** Every kart the child can drive now: the six, then the prize karts. */
export const allKarts = () => [...KARTS, ...wonPrizes('kart')];

/** A kart's card for the choice; a prize kart has a gold rim. */
export function choiceTile(k) {
  const t = kartTile(k);
  if (k.kind === 'kart') t.classList.add('prize');
  return t;
}
