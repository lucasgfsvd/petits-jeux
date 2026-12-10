// Sentences of the geography game (js/mechanics/geo.js). Names come with
// their article (js/data/geo-places.js): "les Pays-Bas" takes "sont".
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';

const plural = (name) => /^les /i.test(name);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const S = {
  where: { fr: (n) => `Où ${plural(n) ? 'sont' : 'est'} ${n} ?`, ja: (n) => `${n}、どこ かな？` },
  place: { fr: (n) => `Mets ${n} à sa place !`, ja: (n) => `${n} を ちず に おいて ね！` },
  name: { fr: (n) => `${cap(n)} !`, ja: (n) => `${n}！` },
  sea: { fr: 'La mer !', ja: 'うみ！' },
  europe: { fr: 'L’Europe', ja: 'ヨーロッパ' },
  usa: { fr: 'Les États-Unis', ja: 'アメリカ' },
  findWay: { fr: 'Trouver', ja: 'さがす' },
  puzzleWay: { fr: 'Le puzzle', ja: 'パズル' },
};

export function geoPhrase(key, ...args) {
  const p = S[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}

/** A pair { fr, ja } (for the ways to play). */
export const geoWord = (key) => ({ fr: S[key].fr, ja: S[key].ja });
