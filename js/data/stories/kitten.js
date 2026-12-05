// Little world: a kitten looks for its mum and meets the farm animals.
import { T, W, prop, page, ask } from './kit.js';

const kitten = (x, y, says, extra = {}) => prop('🐈', x, y, T('le petit chat', 'こねこ'), { says, size: 0.8, ...extra });
// Scenery: touching it says its word.
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), { size: 0.7, ...extra });

export default {
  id: 'kitten',
  cover: '🐱',
  title: T('Le petit chat cherche sa maman', 'こねこ の ママ さがし'),
  pages: [
    page('home', T(
      'Voici le petit chat. Il se réveille. Mais où est sa maman ?',
      'こねこ が おきました。 あれれ？ ママ が いない！',
    ), [kitten(50, 60, T('Miaou ! Maman, où es-tu ?', 'にゃー！ ママ、どこ？')), prop('🧺', 22, 75, T('le panier', 'かご')),
      S('🧸', 80, 78, 'le nounours', 'ぬいぐるみ', { anim: 'shake' }), S('🪴', 86, 40, 'la plante', 'うえきばち'),
      S('🧶', 38, 86, 'la pelote de laine', 'けいと', { anim: 'spin' })]),
    page('meadow', T(
      'Le petit chat sort dans le jardin. Il voit le chien. « Tu es ma maman ? »',
      'こねこ が にわ に でました。 いぬ が いました。 「ママ です か？」',
    ), [kitten(25, 70, T('Tu es ma maman ?', 'ママ です か？'), { flip: true }),
      prop('🐕', 70, 62, T('le chien', 'いぬ'), { says: T('Ouaf ouaf ! Non, je suis le chien !', 'わんわん！ ちがう よ、いぬ だよ！'), enter: 'right' }),
      S('🌳', 10, 34, 'l’arbre', 'き', { size: 1 }), S('☀️', 88, 12, 'le soleil', 'たいよう', { anim: 'spin' }),
      S('☁️', 42, 12, 'le nuage', 'くも'), S('🌷', 48, 88, 'la tulipe', 'チューリップ')]),
    page('meadow', T(
      'Le petit chat voit la vache. « Tu es ma maman ? » « Meuh ! Non, je suis la vache ! »',
      'こねこ が うし に あいました。 「ママ です か？」 「もー！ ちがう よ、うし だよ！」',
    ), [kitten(22, 72, T('Tu es ma maman ?', 'ママ です か？'), { flip: true }),
      prop('🐄', 66, 58, T('la vache', 'うし'), { says: T('Meuh ! Non, je suis la vache !', 'もー！ ちがう よ、うし だよ！'), size: 1.4 }),
      S('🌾', 92, 40, 'le blé', 'むぎ'), S('🌼', 42, 88, 'la fleur', 'はな'),
      S('🦋', 44, 18, 'le papillon', 'ちょうちょ', { anim: 'grow' })]),
    page('meadow', T(
      'Près de la mare, il y a le canard. « Coin coin ! Non, je suis le canard ! »',
      'いけ の そば に あひる が いました。 「がーがー！ ちがう よ、あひる だよ！」',
    ), [kitten(20, 70, T('Tu es ma maman ?', 'ママ です か？'), { flip: true }),
      prop('🦆', 64, 70, T('le canard', 'あひる'), { says: T('Coin coin ! Non, je suis le canard !', 'がーがー！ ちがう よ、あひる だよ！') }),
      prop('🐸', 85, 82, T('la grenouille', 'かえる'), { says: T('Croâ !', 'けろけろ！'), size: 0.7 }),
      S('🪷', 48, 88, 'le nénuphar', 'はす'), S('🌿', 90, 52, 'l’herbe', 'くさ'), S('☁️', 30, 12, 'le nuage', 'くも')]),
    page('meadow', T(
      'Voici le cochon, tout rose. « Groin groin ! Non, je suis le cochon ! »',
      'ピンク の ぶた が いました。 「ぶーぶー！ ちがう よ、ぶた だよ！」',
    ), [kitten(22, 70, T('Tu es ma maman ?', 'ママ です か？'), { flip: true }),
      prop('🐖', 66, 66, T('le cochon', 'ぶた'), { says: T('Groin groin ! Non, je suis le cochon !', 'ぶーぶー！ ちがう よ、ぶた だよ！'), size: 1.2 }),
      S('🏡', 86, 28, 'la maison', 'いえ', { size: 1 }), S('🌻', 44, 88, 'le tournesol', 'ひまわり'),
      S('🐝', 50, 16, 'l’abeille', 'はち', { anim: 'shake' })]),
    page('rain', T(
      'Oh non, il pleut ! Le petit chat est tout mouillé. Il est triste.',
      'あめ が ふって きました。 こねこ、びしょびしょ。 かなしい な。',
    ), [kitten(50, 72, T('Miaou… j’ai froid.', 'にゃー… さむい よ。')),
      prop('🌧️', 30, 18, T('la pluie', 'あめ'), { anim: 'shake' }), prop('🌧️', 72, 22, T('la pluie', 'あめ'), { anim: 'shake' }),
      S('☂️', 82, 72, 'le parapluie', 'かさ', { anim: 'spin' }), S('💧', 18, 58, 'la goutte d’eau', 'みず'),
      S('🍄', 28, 86, 'le champignon', 'きのこ')]),
    page('home', T(
      'Soudain, quelqu’un l’appelle : « Miaou ! » C’est la maman chat !',
      'そのとき、「にゃーん！」 ママ ねこ だ！',
    ), [kitten(28, 72, T('Maman !', 'ママ！'), { flip: true }),
      prop('🐈', 68, 62, T('la maman chat', 'ママ ねこ'), { says: T('Mon petit chat ! Je suis là !', 'ここ だよ、かわいい こねこ！'), size: 1.4, enter: 'right' }),
      S('🪟', 48, 24, 'la fenêtre', 'まど', { size: 1 }), S('🧺', 10, 84, 'le panier', 'かご'),
      S('🧸', 90, 86, 'le nounours', 'ぬいぐるみ', { anim: 'shake' })]),
    page('home', T(
      'Le petit chat fait un gros câlin à sa maman. Ils dorment bien au chaud. Bonne nuit !',
      'こねこ と ママ、ぎゅー！ あたたかい ね。 おやすみ なさい。',
    ), [prop('🐈', 40, 66, T('le petit chat', 'こねこ'), { says: T('Ronron…', 'ごろごろ…'), size: 0.8 }),
      prop('🐈', 60, 62, T('la maman chat', 'ママ ねこ'), { says: T('Ronron…', 'ごろごろ…'), size: 1.3, flip: true }),
      prop('❤️', 50, 30, T('le cœur', 'ハート'), { anim: 'grow' }), prop('🌙', 85, 15, T('la lune', 'つき')),
      S('⭐', 14, 14, 'l’étoile', 'ほし', { anim: 'spin' }), S('🧺', 16, 84, 'le panier', 'かご')]),
  ],
  quiz: [
    ask(T('Qui est la maman du petit chat ?', 'こねこ の ママ、どれ？'),
      [W('🐈', 'la maman chat', 'ママ ねこ'), W('🐄', 'la vache', 'うし'), W('🐕', 'le chien', 'いぬ')], 0),
    ask(T('Qui fait « coin coin » ?', '「がーがー」 って なく の、だれ？'),
      [W('🐖', 'le cochon', 'ぶた'), W('🦆', 'le canard', 'あひる'), W('🐄', 'la vache', 'うし')], 1),
  ],
};
