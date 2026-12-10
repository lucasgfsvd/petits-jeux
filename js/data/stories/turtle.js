// Little world: the big race to the big tree. The fast ones stop on the way
// (carrots, a butterfly, a pond); "pas à pas", the little turtle gets there.
import { T, W, prop, page, ask } from './kit.js';

const turtle = (x, y, says, extra = {}) => prop('🐢', x, y, T('la petite tortue', 'カメ さん'), { says, size: 1.1, ...extra });
const step = T('Pas à pas !', 'いっぽ、いっぽ！');
const rabbit = (x, y, says, extra = {}) => prop('🐇', x, y, T('le lapin', 'うさぎ'), { says, anim: 'hop', ...extra });
const dog = (x, y, says, extra = {}) => prop('🐕', x, y, T('le chien', 'いぬ'), { says, anim: 'hop', ...extra });
const duck = (x, y, says, extra = {}) => prop('🦆', x, y, T('le canard', 'アヒル'), { says, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const num = (e, x, y, fr, ja) => S(e, x, y, fr, ja, { says: T(`${fr[0].toUpperCase()}${fr.slice(1)} !`, `${ja}！`), anim: 'grow', size: 0.9 });

export default {
  id: 'turtle',
  cover: '🐢',
  title: T('La course de la petite tortue', 'カメ さん の かけっこ'),
  pages: [
    page('meadow', T(
      'Aujourd’hui, c’est la grande course ! On court jusqu’au grand arbre.',
      'きょう、かけっこ の ひ！ おおきな き まで はしろう。',
    ), [turtle(16, 74, T('Moi aussi, je cours !', 'カメ も はしる よ！')),
      rabbit(36, 72, T('Je suis rapide !', 'はやい よ！')), dog(56, 72, T('Wouf ! Moi aussi !', 'わん！ ぼく も！')),
      duck(74, 74, T('Coin coin !', 'がーがー！')), S('🌳', 86, 34, 'le grand arbre', 'おおきな き', { size: 1.4 })]),
    page('meadow', T(
      'Un, deux, trois… partez ! Le lapin, le chien et le canard filent. Zoum !',
      'いち、に、さん… よーい、どん！ うさぎ と いぬ と アヒル、びゅーん！',
    ), [num('1️⃣', 20, 22, 'un', 'いち'), num('2️⃣', 40, 22, 'deux', 'に'), num('3️⃣', 60, 22, 'trois', 'さん'),
      rabbit(58, 70, T('Zoum !', 'びゅーん！'), { enter: 'left' }), dog(76, 72, T('Zoum !', 'びゅーん！'), { enter: 'left' }),
      turtle(16, 76, step)]),
    page('meadow', T(
      'Et la petite tortue ? Elle avance tout doucement. Pas à pas, pas à pas.',
      'カメ さん、どう かな？ ゆっくり ゆっくり。 いっぽ、いっぽ。',
    ), [turtle(36, 70, step, { anim: 'hop', size: 1.4 }),
      prop('🐌', 70, 76, T('l’escargot', 'かたつむり'), { says: T('Vas-y, tortue !', 'がんばれ、カメ さん！'), flip: true }),
      S('🌼', 84, 60, 'la fleur', 'おはな', { size: 0.8 })]),
    page('garden', T(
      'Le lapin voit des carottes. Miam ! Il s’arrête pour manger.',
      'うさぎ、にんじん を みつけた。 おいしそう！ とまって もぐもぐ。',
    ), [rabbit(56, 70, T('Miam, des carottes !', 'にんじん、おいしい！'), { size: 1.2 }),
      S('🥕', 74, 76, 'la carotte', 'にんじん', { anim: 'shake' }), S('🥕', 84, 64, 'la carotte', 'にんじん', { anim: 'shake' }),
      turtle(18, 76, step, { enter: 'left' })]),
    page('meadow', T(
      'Le chien voit un papillon. Il joue avec lui. Wouf, wouf !',
      'いぬ、ちょうちょ を みつけた。 いっしょ に あそぼう！ わんわん！',
    ), [dog(54, 68, T('Wouf, wouf !', 'わんわん！'), { size: 1.2 }),
      S('🦋', 70, 30, 'le papillon', 'ちょうちょ', { anim: 'spin', says: T('Attrape-moi !', 'つかまえて ごらん！') }),
      turtle(18, 76, step, { enter: 'left' })]),
    page('pond', T(
      'Le canard voit une mare. Plouf ! Il nage, nage, nage.',
      'アヒル、いけ を みつけた。 ざぶん！ すいすい およいで いる。',
    ), [duck(56, 72, T('Plouf ! Coin coin !', 'ざぶん！ がーがー！'), { anim: 'shake', size: 1.2 }),
      prop('🐸', 80, 78, T('la grenouille', 'カエル'), { says: T('Croa croa !', 'けろけろ！'), anim: 'hop' }),
      turtle(18, 52, step, { enter: 'left' })]),
    page('forest', T(
      'Pas à pas, pas à pas… La petite tortue arrive au grand arbre. Elle est la première !',
      'いっぽ、いっぽ… カメ さん、おおきな き に ついた。 いちばん だ！',
    ), [S('🌳', 64, 40, 'le grand arbre', 'おおきな き', { size: 2 }),
      turtle(36, 72, T('J’y suis !', 'ついた！'), { anim: 'hop', size: 1.4 }),
      S('🥇', 20, 30, 'la médaille', 'メダル', { says: T('Bravo, la tortue !', 'カメ さん、おめでとう！'), anim: 'spin' })]),
    page('forest', T(
      'Les autres arrivent. « Bravo, la tortue ! » Et tout le monde mange des fraises.',
      'みんな も きた。 「カメ さん、すごい！」 みんな で いちご を たべよう。',
    ), [turtle(46, 60, T('Des fraises pour tous !', 'みんな で たべよう！'), { size: 1.3 }),
      S('🍓', 48, 82, 'les fraises', 'いちご', { anim: 'shake', says: T('Miam !', 'おいしい！') }),
      rabbit(20, 72, T('Bravo !', 'すごい！')), dog(76, 72, T('Bravo !', 'すごい！'), { flip: true }),
      duck(86, 44, T('Coin ! Bravo !', 'がー！ すごい！'), { flip: true })]),
  ],
  quiz: [
    ask(T('Qui est arrivé le premier ?', 'いちばん に ついた の、だれ？'),
      [W('🐇', 'le lapin', 'うさぎ'), W('🐢', 'la tortue', 'カメ'), W('🐕', 'le chien', 'いぬ')], 1),
    ask(T('Qu’est-ce que le lapin a mangé ?', 'うさぎ が たべた の、なに？'),
      [W('🥕', 'des carottes', 'にんじん'), W('🍌', 'une banane', 'バナナ'), W('🍕', 'une pizza', 'ピザ')], 0),
    ask(T('Avec qui le chien a-t-il joué ?', 'いぬ と あそんだ の、だれ？'),
      [W('🐟', 'le poisson', 'さかな'), W('🐈', 'le chat', 'ねこ'), W('🦋', 'le papillon', 'ちょうちょ')], 2),
  ],
};
