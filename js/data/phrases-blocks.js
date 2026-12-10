// Sentences and words for the blocks game (build a tower up to the star).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const B = {
  build: { fr: 'Construis une tour jusqu’à l’étoile !', ja: 'ほし まで つみき を つもう！' },
  square: { fr: 'le carré', ja: 'しかく' },
  brick: { fr: 'la brique', ja: 'ながい つみき' },
  roof: { fr: 'le toit', ja: 'やね' },
  crash: {
    fr: ['Badaboum ! Ha ha !', 'Patatras ! Tout est tombé !', 'Boum ! Oh là là !'],
    ja: ['ガラガラ ドーン！ アハハ！', 'あらら、たおれちゃった！', 'ドッスン！ アハハ！'],
  },
  slide: { fr: ['Oups, ça glisse sur le toit !', 'Zou, le toit est pointu !'], ja: ['つるん！ やね から すべった！', 'やね の うえ、つるつる！'] },
  tall: { fr: ['Quelle grande tour !', 'Elle touche l’étoile !'], ja: ['たかい タワー！', 'ほし に とどいた！'] },
};

/** blocksPhrase('build') — lists give a random variant. */
export function blocksPhrase(key) {
  const p = B[key][lang()];
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}
