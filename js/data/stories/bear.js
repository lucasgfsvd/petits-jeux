// Little world: a little bear's bedtime routine, ending with counting stars.
import { T, W, prop, page, ask } from './kit.js';

const bear = (x, y, says, extra = {}) => prop('🐻', x, y, T('le petit ours', 'こぐま'), { says, size: 0.9, ...extra });
const mum = (x, y, says, extra = {}) => prop('🐻', x, y, T('maman ours', 'ママ くま'), { says, size: 1.3, ...extra });
// Scenery: touching it says its word.
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const star = (x, y, fr, ja) => prop('⭐', x, y, T('l’étoile', 'ほし'), { says: T(fr, ja), anim: 'spin', size: 0.8 });

export default {
  id: 'bear',
  cover: '🐻',
  title: T('Bonne nuit, petit ours', 'おやすみ、こぐま'),
  pages: [
    page('home', T(
      'Le soir arrive. Le petit ours a beaucoup joué. Il est fatigué.',
      'ゆうがた に なりました。 こぐま、たくさん あそんだ ね。 もう ねむい な。',
    ), [bear(40, 62, T('Je suis fatigué !', 'ねむい よー。'), { anim: 'shake' }),
      S('⚽', 70, 80, 'le ballon', 'ボール', { size: 0.8, anim: 'spin' }), S('🧸', 88, 70, 'le nounours', 'ぬいぐるみ', { size: 0.8 }),
      S('🌇', 74, 24, 'le coucher de soleil', 'ゆうひ'), S('🪀', 18, 84, 'le yoyo', 'ヨーヨー', { size: 0.7, anim: 'hop' })]),
    page('home', T(
      'D’abord, le bain ! Plouf ! Le petit ours se lave avec du savon.',
      'まず、おふろ！ ざぶーん！ せっけん で あらおう。',
    ), [S('🛁', 50, 70, 'la baignoire', 'おふろ', { size: 1.8 }),
      bear(48, 48, T('Plouf ! C’est chaud !', 'ざぶーん！ あったかい！'), { anim: 'hop' }),
      S('🧼', 18, 82, 'le savon', 'せっけん', { size: 0.8, anim: 'shake' }), S('🫧', 76, 30, 'les bulles', 'あわ', { anim: 'grow' }),
      prop('🦆', 82, 66, T('le petit canard', 'あひる'), { says: T('Coin coin !', 'がーがー！'), size: 0.7 })]),
    page('bedroom', T(
      'Ensuite, le pyjama. Un pied, deux pieds… Voilà !',
      'それから、パジャマ を きます。 あし を いっぽん、にほん… できた！',
    ), [bear(42, 60, T('J’ai mis mon pyjama !', 'パジャマ、きた よ！'), { anim: 'spin' }),
      S('👕', 70, 66, 'le pyjama', 'パジャマ', { size: 0.9, anim: 'shake' }), S('🧦', 20, 82, 'les chaussettes', 'くつした', { size: 0.8 }),
      S('🛏️', 82, 82, 'le lit', 'ベッド', { size: 1.1 }), S('🪟', 20, 24, 'la fenêtre', 'まど', { size: 0.9 })]),
    page('home', T(
      'Maintenant, on se brosse les dents. Frotte, frotte, frotte !',
      'さあ、はみがき しよう。 ごしごし、ごしごし！',
    ), [bear(38, 60, T('Ma bouche est toute propre !', 'おくち、ぴかぴか！'), { anim: 'hop' }),
      S('🪥', 64, 58, 'la brosse à dents', 'はブラシ', { anim: 'shake' }), S('🪞', 82, 30, 'le miroir', 'かがみ', { size: 1.1 }),
      S('🚰', 84, 74, 'le robinet', 'すいどう', { size: 0.8 }), S('🧴', 16, 82, 'le dentifrice', 'はみがきこ', { size: 0.7 })]),
    page('bedroom', T(
      'Maman ours lit une histoire. Il était une fois… une petite étoile.',
      'ママ くま が えほん を よんで くれます。 むかし むかし、ちいさな ほし が…',
    ), [mum(70, 58, T('Écoute bien, mon petit.', 'よく きいて ね。')),
      bear(36, 66, T('Encore une histoire !', 'もう いっかい よんで！')),
      S('📖', 54, 74, 'le livre', 'えほん', { anim: 'grow' }), S('💡', 86, 20, 'la lampe', 'でんき', { size: 0.8 }),
      S('⭐', 14, 22, 'la petite étoile', 'ちいさな ほし', { size: 0.6, anim: 'spin' })]),
    page('night', T(
      'Le petit ours regarde par la fenêtre. Voici la lune ! Bonsoir, la lune !',
      'まど から おそと を みよう。 おつきさま だ！ こんばんは、おつきさま！',
    ), [prop('🌙', 70, 26, T('la lune', 'つき'), { says: T('Bonsoir, petit ours !', 'こんばんは、こぐま！'), size: 1.5, anim: 'grow' }),
      bear(30, 74, T('Bonsoir, la lune !', 'こんばんは！'), { enter: 'bottom' }),
      prop('🦉', 86, 70, T('le hibou', 'ふくろう'), { says: T('Hou hou !', 'ほーほー！'), size: 0.9 }),
      S('🌲', 12, 58, 'le sapin', 'き', { size: 1.2 })]),
    page('night', T(
      'Comptons les étoiles : une, deux, trois, quatre, cinq !',
      'ほし を かぞえよう。 いち、に、さん、よん、ご！',
    ), [star(14, 20, 'Une !', 'いち！'), star(32, 36, 'Deux !', 'に！'), star(52, 18, 'Trois !', 'さん！'),
      star(72, 34, 'Quatre !', 'よん！'), star(88, 16, 'Cinq !', 'ご！'),
      bear(50, 76, T('Cinq étoiles !', 'ほし が いつつ！'), { anim: 'hop' })]),
    page('bedroom', T(
      'Un gros câlin, un bisou. Le petit ours ferme les yeux. Bonne nuit, petit ours !',
      'ぎゅっ と して、チュッ。 こぐま が め を とじます。 おやすみ、こぐま！',
    ), [bear(40, 68, T('Bonne nuit, maman !', 'おやすみ、ママ！'), { anim: 'shake' }),
      mum(66, 60, T('Fais de beaux rêves !', 'いい ゆめ を みて ね。'), { flip: true }),
      prop('💤', 28, 40, T('le dodo', 'ねんね'), { says: T('Zzz…', 'すやすや…'), anim: 'grow' }),
      S('🌙', 86, 16, 'la lune', 'つき', { size: 0.8 }), S('🧸', 14, 84, 'le nounours', 'ぬいぐるみ', { size: 0.7 })]),
  ],
  quiz: [
    ask(T('Où le petit ours prend-il son bain ?', 'こぐま の おふろ、どれ？'),
      [W('🛏️', 'le lit', 'ベッド'), W('🛁', 'la baignoire', 'おふろ'), W('📖', 'le livre', 'えほん')], 1),
    ask(T('Combien d’étoiles le petit ours a-t-il comptées ?', 'こぐま が かぞえた ほし、いくつ？'),
      [W('2️⃣', 'deux', 'に'), W('3️⃣', 'trois', 'さん'), W('5️⃣', 'cinq', 'ご')], 2),
    ask(T('Qu’est-ce qu’on voit la nuit ?', 'よる に みえる の、どれ？'),
      [W('🌙', 'la lune', 'つき'), W('☀️', 'le soleil', 'たいよう'), W('🌈', 'l’arc-en-ciel', 'にじ')], 0),
  ],
};
