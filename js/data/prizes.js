// What a full album page gives (js/album/prizes.js): in turn a kart for the
// kart race, a hat for the fox of the jump game, an outfit for dress-up. Six
// of each: 18 prizes for the 18 full pages of the album (109 stickers).
import { prizeOutfits } from './dressup-prizes.js';

const kart = (id, hex, e, fr, ja) => ({ kind: 'kart', id: `kart-${id}`, hex, e, color: { fr, ja },
  fr: `le kart ${fr.replace(/^(le |l’)/, '')}`, ja: `${ja} の カート` });

export const prizeKarts = [
  kart('orange', '#fb8c00', '🦊', 'l’orange', 'オレンジ'),
  kart('gold', '#ffc107', '🦄', 'le doré', 'きんいろ'),
  kart('white', '#f5f5f5', '🐰', 'le blanc', 'しろ'),
  kart('turquoise', '#26c6da', '🐬', 'le turquoise', 'みずいろ'),
  kart('black', '#263238', '🐧', 'le noir', 'くろ'),
  kart('brown', '#8d6e63', '🐻', 'le marron', 'ちゃいろ'),
];

const hat = (id, fr, ja) => ({ kind: 'hat', id: `hat-${id}`, hat: id, fr, ja });

export const foxHats = [
  hat('crown', 'la couronne du renard', 'きつね の おうかん'),
  hat('party', 'le chapeau de fête', 'パーティー の ぼうし'),
  hat('top', 'le chapeau haut-de-forme', 'シルクハット'),
  hat('flowers', 'la couronne de fleurs', 'はな の かんむり'),
  hat('wizard', 'le chapeau de magicien', 'まほうつかい の ぼうし'),
  hat('cap', 'la casquette du renard', 'きつね の キャップ'),
];

const outfits = prizeOutfits.map((o) => ({ kind: 'outfit', id: `outfit-${o.id}`, outfit: o, fr: o.fr, ja: o.ja }));

/** The prizes in the order the pages give them: kart, hat, outfit, kart… */
export const PRIZES = prizeKarts.flatMap((k, i) => [k, foxHats[i], outfits[i]]);
