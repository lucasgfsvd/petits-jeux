// Words and sentences for the train set (きしゃ): lay the track, the train runs.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const W = (id, e, fr, ja) => ({ id, e, fr, ja });

export const trainWords = {
  train: W('train', '🚂', 'le train', 'きしゃ'),
  rails: W('rails', '', 'les rails', 'せんろ'),
  station: W('station', '🚉', 'la gare', 'えき'),
};

/** Who rides in the wagons (animal passengers, or cargo in the big world). */
export const riders = ['🐻', '🐰', '🐷', '🐸', '🐼', '🐨', '🐵', '🐯'];
export const cargo = ['📦', '🍎', '🎁', '🪵', '🧸', '🍉'];

const T = {
  lay: { fr: 'Pose les rails pour le train !', ja: 'せんろ を つなげて ね！' },
  layBig: { fr: 'Construis la voie jusqu’à la gare !', ja: 'えき まで せんろ を つなげよう！' },
  noFit: { fr: 'Pas celui-là ! Regarde la forme.', ja: 'かたち が ちがう よ！' },
  more: { fr: ['Encore un rail !', 'Et un autre !'], ja: ['もう ひとつ！', 'つぎ の せんろ！'] },
  ready: { fr: 'Les rails sont prêts !', ja: 'せんろ が できた！' },
  go: { fr: 'Touche le train pour partir !', ja: 'きしゃ を タッチ して しゅっぱつ！' },
  toot: { fr: ['Tchou tchou !', 'En voiture !'], ja: ['ポッポー！', 'しゅっぱつ しんこう！'] },
  arrive: {
    fr: ['Terminus ! Tout le monde descend !', 'Nous voilà à la gare !'],
    ja: ['とうちゃく！ みんな おりて ね！', 'えき に ついた よ！'],
  },
  unload: { fr: ['La livraison est arrivée !', 'Tout est livré !'], ja: ['にもつ が とどいた よ！', 'はこんだ よ！'] },
};

export function trainPhrase(key, ...args) {
  const p = T[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}
