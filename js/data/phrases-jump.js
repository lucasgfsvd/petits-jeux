// Sentences for the jump-and-run game (the little fox's walk).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];

// Join a list of words: "a, b et c" / "a と b と c".
const list = {
  fr: (ws) => (ws.length > 1 ? `${ws.slice(0, -1).join(', ')} et ${ws[ws.length - 1]}` : ws[0] || ''),
  ja: (ws) => ws.join(' と '),
};

const S = {
  theme: {
    fr: (id) => ({ meadow: 'La prairie !', beach: 'La plage !', snow: 'La montagne de neige !', forest: 'La forêt !', night: 'Le château de la nuit !' })[id],
    ja: (id) => ({ meadow: 'のはら だよ！', beach: 'うみ だよ！', snow: 'ゆきやま だよ！', forest: 'もり だよ！', night: 'よる の おしろ だよ！' })[id],
  },
  howSmall: { fr: 'Touche l’écran pour sauter !', ja: 'がめん を タッチ して ジャンプ！' },
  howBig: { fr: 'Les flèches pour marcher, le gros bouton pour sauter !', ja: 'やじるし で あるいて、 まるい ボタン で ジャンプ！' },
  goalHint: { fr: 'Va jusqu’aux ballons !', ja: 'ふうせん の ところ まで いこう！' },
  jumpHint: { fr: 'Saute !', ja: 'ジャンプ！' },
  count: { fr: (k) => n(k), ja: (k) => n(k) },
  found: { fr: (w) => `C’est ${w} !`, ja: (w) => `${w} だ！` },
  boing: { fr: ['Boing !', 'Boing boing !', 'Boïng !'], ja: ['ぼよーん！', 'ぴょーん！', 'ぼいーん！'] },
  oops: { fr: ['Oups !', 'Pardon !', 'Oh là là !'], ja: ['おっと！', 'ごめんね！', 'あらら！'] },
  cloud: { fr: ['Hop, le nuage t’aide !', 'Le petit nuage te porte !'], ja: ['くも さん が たすけて くれた よ！', 'くも に のって ふわふわ！'] },
  spring: { fr: ['Youpi !', 'Tout en haut !'], ja: ['びょーん！', 'たかい たかい！'] },
  goal: { fr: ['Arrivé ! Bravo !', 'Tu as réussi !'], ja: ['ゴール！ やったね！', 'ゴール！ すごい！'] },
  starsTotal: {
    fr: (k) => (k ? `Tu as attrapé ${n(k)} ${k > 1 ? 'étoiles' : 'étoile'} !` : 'On repart !'),
    ja: (k) => (k ? `ほし を ${n(k)} こ あつめた ね！` : 'もう いっかい いこう！'),
  },
  foundAll: {
    fr: (ws) => `Tu as trouvé ${list.fr(ws)} !`,
    ja: (ws) => `${list.ja(ws)} を みつけた ね！`,
  },
};

/** jumpPhrase('theme', 'beach') — lists give a random variant. */
export function jumpPhrase(key, ...args) {
  const p = S[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}
