// Sentences of the "repeat after me" games (js/mechanics/simon.js): the
// music bells and the coloured dance floor. Japanese avoids the particle は.
import { lang } from '../core/i18n.js';

const T = {
  listen: { fr: 'Écoute bien…', ja: 'よく きいて ね…' },
  watch: { fr: 'Regarde bien où je danse…', ja: 'どこ で おどる か、よく みて ね…' },
  yourTurnMusic: { fr: 'À toi ! Joue la même musique !', ja: 'きみ の ばん！ おなじ おと を ならして ね！' },
  yourTurnFloor: { fr: 'À toi ! Saute sur les mêmes couleurs !', ja: 'きみ の ばん！ おなじ いろ に ジャンプ して ね！' },
  againMusic: { fr: 'Oups ! Écoute encore une fois.', ja: 'あれれ？ もう いちど きいて ね。' },
  againFloor: { fr: 'Oups ! Regarde encore une fois.', ja: 'あれれ？ もう いちど みて ね。' },
  wellPlayed: { fr: 'Bravo, c’est la même musique !', ja: 'おなじ おと だね！ じょうず！' },
  wellDanced: { fr: 'Bravo, c’est la même danse !', ja: 'おなじ ダンス だね！ じょうず！' },
};

export function simonPhrase(key) {
  return T[key][lang()];
}
