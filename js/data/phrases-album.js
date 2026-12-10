// Sentences for the sticker album (js/album/): the gift after a star, a full
// page and its prize, the album book. Japanese avoids the particle は.
import { lang } from '../core/i18n.js';

const S = {
  album: { fr: 'Mon album d’autocollants !', ja: 'わたし の シール ちょう！' },
  myStickers: { fr: 'mes autocollants', ja: 'もらった シール' },
  soon: { fr: 'Gagne une étoile pour la trouver !', ja: 'ほし を とったら もらえるよ！' },
  pageFull: { fr: 'Une page pleine ! Un cadeau !', ja: 'ページ が いっぱい！ プレゼント！' },
  albumFull: { fr: 'L’album est plein ! Une grande étoile !', ja: 'アルバム が いっぱい！ おおきな ほし！' },
  prizeSoon: { fr: 'Remplis la page pour gagner un cadeau !', ja: 'ページ を うめたら プレゼント！' },
  prizeIs: { fr: (w) => `Ton cadeau : ${w} !`, ja: (w) => `プレゼント、${w}！` },
};

/** albumPhrase('pageFull'), albumPhrase('prizeIs', word) */
export function albumPhrase(key, ...args) {
  const p = S[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}

/** The {fr, ja} pair itself (for things that say a word, like a drawer tab). */
export const albumWord = (key) => S[key];
