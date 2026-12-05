// Little world: after the rain, a little bird looks for the colours.
import { T, W, prop, page, ask } from './kit.js';

const bird = (x, y, says, extra = {}) => prop('🐦', x, y, T('le petit oiseau', 'ことり'), { says, ...extra });
// Scenery and coloured things: touching them says their word.
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);

export default {
  id: 'rainbow',
  cover: '🌈',
  title: T('Les couleurs de l’arc-en-ciel', 'にじ の いろ'),
  pages: [
    page('rain', T(
      'Il pleut. Le petit oiseau attend sous l’arbre.',
      'あめ が ふって います。 ことり が き の した で まって います。',
    ), [bird(40, 62, T('Cui cui ! Je n’aime pas la pluie.', 'ぴよぴよ！ あめ、いや だな。')),
      S('🌳', 20, 48, 'l’arbre', 'き', { size: 1.6 }), S('🌧️', 60, 15, 'la pluie', 'あめ', { anim: 'shake' }),
      S('🌧️', 86, 20, 'la pluie', 'あめ', { anim: 'shake' }), S('💧', 72, 62, 'la goutte d’eau', 'みず', { size: 0.6 })]),
    page('meadow', T(
      'La pluie s’arrête. Le soleil revient ! Le petit oiseau veut trouver les couleurs.',
      'あめ が やみました。 おひさま が でて きた！ ことり が いろ を さがし に いきます。',
    ), [bird(30, 56, T('Je cherche les couleurs !', 'いろ を さがす よ！'), { enter: 'left', flip: true }),
      S('☀️', 80, 15, 'le soleil', 'たいよう', { anim: 'spin' }), S('☁️', 46, 14, 'le nuage', 'くも'),
      S('🌳', 86, 46, 'l’arbre', 'き', { size: 1.2 }), S('🌷', 58, 86, 'la tulipe', 'チューリップ', { size: 0.7 })]),
    page('garden', T(
      'Rouge ! Voici une pomme rouge. Et une fraise rouge !',
      'あか！ あかい りんご。 あかい いちご も！',
    ), [bird(18, 30, T('Rouge ! J’ai trouvé le rouge !', 'あか、みつけた！'), { flip: true }),
      S('🍎', 46, 72, 'la pomme rouge', 'あかい りんご', { anim: 'grow' }),
      S('🍓', 66, 80, 'la fraise rouge', 'あかい いちご', { anim: 'hop' }),
      S('🌹', 86, 72, 'la rose rouge', 'あかい ばら', { anim: 'shake' }), S('☀️', 86, 12, 'le soleil', 'たいよう', { size: 0.7 })]),
    page('garden', T(
      'Orange ! Voici une carotte orange. Et une citrouille orange !',
      'オレンジ！ オレンジ の にんじん。 オレンジ の かぼちゃ も！',
    ), [bird(20, 30, T('Orange ! J’ai trouvé l’orange !', 'オレンジ、みつけた！'), { flip: true }),
      S('🥕', 42, 74, 'la carotte orange', 'オレンジ の にんじん', { anim: 'shake' }),
      S('🎃', 66, 72, 'la citrouille orange', 'オレンジ の かぼちゃ', { size: 1.3, anim: 'grow' }),
      S('🍊', 88, 82, 'l’orange', 'オレンジ', { size: 0.8, anim: 'spin' })]),
    page('meadow', T(
      'Jaune ! Le soleil est jaune. La banane est jaune. Le poussin est jaune !',
      'きいろ！ たいよう も きいろ。 バナナ も きいろ。 ひよこ も きいろ！',
    ), [bird(22, 56, T('Jaune ! J’ai trouvé le jaune !', 'きいろ、みつけた！'), { flip: true }),
      S('☀️', 82, 14, 'le soleil jaune', 'きいろい たいよう', { anim: 'grow' }),
      S('🍌', 46, 76, 'la banane jaune', 'きいろい バナナ', { anim: 'shake' }),
      prop('🐥', 66, 72, T('le poussin', 'ひよこ'), { says: T('Piou piou ! Je suis jaune !', 'ぴよぴよ！ きいろ だよ！') }),
      S('🌼', 88, 86, 'la fleur jaune', 'きいろい はな', { size: 0.7 })]),
    page('meadow', T(
      'Vert ! L’herbe est verte. Et voici une grenouille verte !',
      'みどり！ くさ も みどり。 みどり の かえる も いる よ！',
    ), [bird(20, 56, T('Vert ! J’ai trouvé le vert !', 'みどり、みつけた！'), { flip: true }),
      prop('🐸', 58, 74, T('la grenouille verte', 'みどり の かえる'), { says: T('Croâ ! Je suis verte !', 'けろけろ！ みどり だよ！'), anim: 'hop' }),
      S('🌿', 34, 86, 'l’herbe verte', 'みどり の くさ'), S('🌳', 86, 44, 'l’arbre vert', 'みどり の き', { size: 1.2 }),
      S('🍀', 82, 86, 'le trèfle', 'クローバー', { size: 0.7, anim: 'spin' })]),
    page('sea', T(
      'Bleu ! La mer est bleue. Le poisson est bleu, la baleine aussi !',
      'あお！ うみ も あお。 さかな も あお、くじら も あお！',
    ), [bird(22, 22, T('Bleu ! J’ai trouvé le bleu !', 'あお、みつけた！'), { flip: true }),
      S('🐟', 44, 72, 'le poisson bleu', 'あおい さかな', { anim: 'hop' }),
      prop('🐳', 74, 64, T('la baleine bleue', 'あおい くじら'), { says: T('Pfff ! Je suis bleue !', 'ぷしゅー！ あお だよ！'), size: 1.4 }),
      S('💧', 60, 88, 'l’eau', 'みず', { size: 0.6 }), S('☁️', 70, 14, 'le nuage', 'くも', { size: 0.7 })]),
    page('garden', T(
      'Violet ! Voici du raisin violet et une aubergine violette.',
      'むらさき！ むらさき の ぶどう と、むらさき の なす！',
    ), [bird(20, 30, T('Violet ! J’ai trouvé le violet !', 'むらさき、みつけた！'), { flip: true }),
      S('🍇', 46, 72, 'le raisin violet', 'むらさき の ぶどう', { anim: 'grow' }),
      S('🍆', 68, 76, 'l’aubergine violette', 'むらさき の なす', { anim: 'shake' }),
      S('☂️', 88, 70, 'le parapluie violet', 'むらさき の かさ', { anim: 'spin' })]),
    page('sky', T(
      'Regarde ! Toutes les couleurs dans le ciel : c’est un arc-en-ciel ! Merci, petit oiseau !',
      'みて！ そら に ぜんぶ の いろ。 にじ だ！ ありがとう、ことり！',
    ), [S('🌈', 50, 38, 'l’arc-en-ciel', 'にじ', { size: 2.2, anim: 'grow' }),
      bird(28, 74, T('Rouge, orange, jaune, vert, bleu, violet !', 'あか、オレンジ、きいろ、みどり、あお、むらさき！'), { enter: 'left', flip: true }),
      S('☀️', 86, 14, 'le soleil', 'たいよう', { anim: 'spin' }), S('☁️', 14, 16, 'le nuage', 'くも', { size: 0.8 })]),
  ],
  quiz: [
    ask(T('De quelle couleur est la pomme ?', 'りんご の いろ、どれ？'),
      [W('🔴', 'rouge', 'あか'), W('🔵', 'bleu', 'あお'), W('🟡', 'jaune', 'きいろ')], 0),
    ask(T('Qui est vert ?', 'みどり なの、だれ？'),
      [W('🍌', 'la banane', 'バナナ'), W('🐸', 'la grenouille', 'かえる'), W('🐳', 'la baleine', 'くじら')], 1),
    ask(T('Qu’est-ce qui apparaît dans le ciel à la fin ?', 'さいご に そら に でた の、なに？'),
      [W('🍇', 'le raisin', 'ぶどう'), W('🥕', 'la carotte', 'にんじん'), W('🌈', 'l’arc-en-ciel', 'にじ')], 2),
  ],
};
