// Little world: the wind takes a mouse's red balloon; the cat, the giraffe
// and the elephant cannot reach it (the elephant blows it higher!); a bird does.
import { T, W, prop, page, ask } from './kit.js';

const mouse = (x, y, says, extra = {}) => prop('🐭', x, y, T('la petite souris', 'ねずみ さん'), { says, ...extra });
const balloon = (x, y, extra = {}) => prop('🎈', x, y, T('le ballon rouge', 'あかい ふうせん'), { anim: 'hop', size: 1.2, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const tooHigh = T('Trop haut !', 'とどかない！');

export default {
  id: 'balloon',
  cover: '🎈',
  title: T('Le ballon rouge s’envole', 'あかい ふうせん、まって！'),
  pages: [
    page('garden', T(
      'La petite souris a un beau ballon rouge. Il est tout rond !',
      'ねずみ さん の あかい ふうせん。 まんまる だ ね！',
    ), [mouse(36, 70, T('J’adore mon ballon !', 'ふうせん、だいすき！'), { anim: 'hop' }),
      balloon(52, 30, { says: T('Mon beau ballon rouge !', 'あかい ふうせん！') }),
      S('🌷', 80, 78, 'la fleur', 'おはな'), S('🦋', 82, 30, 'le papillon', 'ちょうちょ', { size: 0.8, anim: 'spin' })]),
    page('garden', T(
      'Oh ! Le vent souffle. Fiou ! Le ballon s’envole !',
      'あっ！ かぜ が ふいた。 ひゅーっ！ ふうせん が とんで いく！',
    ), [S('🌬️', 20, 30, 'le vent', 'かぜ', { says: T('Fiouuu !', 'ひゅーっ！'), anim: 'shake' }),
      balloon(70, 20, { says: T('Au revoir !', 'ばいばーい！'), anim: 'spin', enter: 'bottom' }),
      mouse(40, 72, T('Reviens, ballon !', 'まって、ふうせん！'), { anim: 'shake' })]),
    page('farm', T(
      'Le chat saute pour l’attraper. Hop ! Trop haut !',
      'ねこ が ジャンプ！ ぴょん！ でも とどかない！',
    ), [prop('🐈', 44, 62, T('le chat', 'ねこ'), { says: tooHigh, anim: 'hop', size: 1.2 }),
      balloon(62, 18), mouse(16, 78, T('Attrape-le !', 'つかまえて！'), { enter: 'left' }),
      S('🌾', 84, 80, 'le blé', 'むぎ')]),
    page('meadow', T(
      'La girafe tend son grand cou… Presque ! Trop haut !',
      'キリン が ながい くび を のばして… おしい！ とどかない！',
    ), [prop('🦒', 46, 52, T('la girafe', 'キリン'), { says: tooHigh, anim: 'grow', size: 1.8 }),
      balloon(66, 16), mouse(16, 80, T('Attrape-le !', 'つかまえて！'), { enter: 'left' }),
      S('🌳', 86, 50, 'l’arbre', 'き', { size: 1.2 })]),
    page('meadow', T(
      'L’éléphant lève sa trompe… Pfff ! Oups, il souffle le ballon encore plus haut !',
      'ゾウ が はな を のばして… ぶおーっ！ あれれ、ふうせん、もっと たかく！',
    ), [prop('🐘', 40, 60, T('l’éléphant', 'ゾウ'), { says: T('Pfff ! Oups !', 'ぶおーっ！ あれれ！'), anim: 'shake', size: 1.6 }),
      balloon(72, 14, { anim: 'spin' }), S('💨', 58, 34, 'le souffle', 'いき', { says: T('Pfff !', 'ぶおーっ！'), anim: 'grow' }),
      mouse(16, 80, T('Oh non !', 'あーあ！'))]),
    page('sky', T(
      'Le ballon monte jusqu’aux nuages. Qui vole là-haut ? Un oiseau !',
      'ふうせん、くも まで のぼった。 そら を とんで いる の、だれ？ ことり だ！',
    ), [S('☁️', 24, 26, 'le nuage', 'くも', { size: 1.4, anim: 'grow' }), balloon(56, 40),
      prop('🐦', 82, 60, T('l’oiseau', 'ことり'), { says: T('Cui cui ! J’arrive !', 'ぴぴっ！ いま いく よ！'), enter: 'right', flip: true }),
      S('☀️', 84, 18, 'le soleil', 'おひさま', { size: 0.9, anim: 'spin' })]),
    page('sky', T(
      'L’oiseau attrape la ficelle avec son bec. Hop ! Il l’a !',
      'ことり が くちばし で ひも を ぱくっ。 つかまえた！',
    ), [prop('🐦', 46, 52, T('l’oiseau', 'ことり'), { says: T('Je l’ai !', 'つかまえた！'), anim: 'hop', size: 1.2, flip: true }),
      balloon(54, 26, { says: T('Ouf !', 'ふう！') }), S('☁️', 16, 74, 'le nuage', 'くも', { size: 1.2 }),
      S('☁️', 84, 30, 'le nuage', 'くも')]),
    page('garden', T(
      'L’oiseau rapporte le ballon. « Merci ! » La souris fait un gros nœud. Le ballon reste avec elle !',
      'ことり が ふうせん を もって きて くれた。 「ありがとう！」 ひも を ぎゅっ と むすんで、もう だいじょうぶ！',
    ), [mouse(34, 70, T('Merci, petit oiseau !', 'ありがとう、ことり さん！'), { anim: 'hop' }),
      balloon(40, 30, { says: T('Je reste ici !', 'ずっと いっしょ！') }),
      prop('🐦', 70, 56, T('l’oiseau', 'ことり'), { says: T('De rien !', 'どういたしまして！'), flip: true }),
      S('❤️', 82, 24, 'le cœur', 'ハート', { size: 0.8, anim: 'grow' })]),
  ],
  quiz: [
    ask(T('De quelle couleur est le ballon ?', 'ふうせん、なに いろ？'),
      [W('🔵', 'bleu', 'あお'), W('🔴', 'rouge', 'あか'), W('🟢', 'vert', 'みどり')], 1),
    ask(T('Qui a emporté le ballon ?', 'ふうせん を とばした の、なに？'),
      [W('🌬️', 'le vent', 'かぜ'), W('🌧️', 'la pluie', 'あめ'), W('🌙', 'la lune', 'つき')], 0),
    ask(T('Qui a attrapé le ballon ?', 'ふうせん を つかまえた の、だれ？'),
      [W('🦒', 'la girafe', 'キリン'), W('🐈', 'le chat', 'ねこ'), W('🐦', 'l’oiseau', 'ことり')], 2),
  ],
};
