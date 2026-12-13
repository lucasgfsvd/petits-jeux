// Sentences for the trampoline game (トランポリン, js/mechanics/trampoline.js):
// the fox bounces from one trampoline to the next and gathers the stars.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const NUM = {
  fr: ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'],
  ja: ['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち'],
};

const P = {
  // first instructions: one action, at most 45 characters in French
  go: { fr: 'Touche un trampoline pour sauter !', ja: 'トランポリン を おして ジャンプ！' },
  goNum: { fr: (n) => `Saute jusqu’à l’étoile ${NUM.fr[n - 1]} !`, ja: (n) => `${NUM.ja[n - 1]} の ほし まで ジャンプ！` },
  star: { fr: ['Une étoile !', 'Hop, une étoile !', 'Attrapée !'], ja: ['ほし ゲット！', 'ぴょーん、 ほし！', 'とれた！'] },
  count: { fr: (n) => `${NUM.fr[n - 1]} !`, ja: (n) => `${NUM.ja[n - 1]}！` },
  notYet: { fr: (n) => `D’abord l’étoile ${NUM.fr[n - 1]} !`, ja: (n) => `さき に ${NUM.ja[n - 1]} の ほし！` },
  flip: { fr: ['Wouah, une pirouette !', 'Hop, un salto !'], ja: ['くるっと まわった！', 'すごい、 ちゅうがえり！'] },
  allDone: {
    fr: ['Toutes les étoiles ! Bravo !', 'Quel sauteur ! Bravo !'],
    ja: ['ほし ぜんぶ とれた！', 'ジャンプ の めいじん！'],
  },
};

/** tpSay('star') → a random variant; tpSay('goNum', 2) → a sentence. */
export function tpSay(key, ...args) {
  const p = P[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}
