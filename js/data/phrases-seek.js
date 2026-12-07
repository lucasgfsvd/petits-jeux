// Sentences for the find-it scenes, the counting basket and the trays.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';

const S = {
  findColor: { fr: (c) => `Trouve quelque chose ${/^[aeiouéè]/i.test(c) ? 'd’' : 'de '}${c} !`, ja: (c) => `${c} の もの、どこかな？` },
  colorOf: { fr: (c) => `C’est ${c} !`, ja: (c) => `${c} だよ！` },
  twinShown: { fr: 'Trouve le même dans l’image !', ja: 'おなじ もの を さがして ね！' },
  // basket: fr (n word, thing plural/singular), ja (thing, tsu-counter)
  putIn: {
    fr: (n, thing) => `Mets ${n} ${thing} dans le panier !`,
    ja: (thing, n) => `${thing} を ${n} かご に いれて ね！`,
  },
  tooMany: { fr: 'Oh, il y en a trop ! Enlève-en un.', ja: 'おおすぎる よ！ ひとつ だして ね。' },
  basketDone: { fr: (n) => `Bravo, il y en a ${n} !`, ja: (n) => `やったね、${n}！` },
  // trays
  trayAsk: {
    fr: 'Où il y en a le plus ? Touche pour compter, puis donne la couronne !',
    ja: 'どっち が おおい？ さわって かぞえて、おうかん を あげて ね！',
  },
  trayAskNumber: {
    fr: 'Quel est le plus grand nombre ? Touche pour compter, puis donne la couronne !',
    ja: 'どっち の かず が おおきい？ さわって かぞえて、おうかん を あげて ね！',
  },
  crown: { fr: 'la couronne', ja: 'おうかん' },
  thereAre: { fr: (n) => `Il y en a ${n} !`, ja: (n) => `${n}！` },
};

export function seekPhrase(key, ...args) {
  const p = S[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}

const JA_TSU = ['', 'ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'];
/** Japanese "how many things" word (1–10), e.g. 3 → みっつ. */
export const jaCount = (n) => JA_TSU[n] || String(n);
