// Little world: a rainy day is a great day. A chick puts on its boots,
// jumps in every puddle (splash!), meets the snail and the frog, sails a boat.
import { T, W, prop, page, ask } from './kit.js';

const chick = (x, y, says, extra = {}) => prop('🐥', x, y, T('le petit poussin', 'ひよこ さん'), { says, size: 1.2, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const puddle = (x, y) => S('💦', x, y, 'la flaque', 'みずたまり', { says: T('Splash !', 'ばしゃん！'), anim: 'grow' });
const drop = (x, y) => S('💧', x, y, 'la goutte de pluie', 'あめ', { says: T('Plic, ploc !', 'ぽつ、ぽつ！'), anim: 'hop', size: 0.8 });
const boot = (x, y, fr, ja) => S('👢', x, y, 'la botte jaune', 'きいろ の ながぐつ', { says: T(fr, ja), hue: 20, anim: 'hop' });

export default {
  id: 'rain',
  cover: '☔',
  title: T('Vive la pluie !', 'あめ の ひ、だいすき'),
  pages: [
    page('home', T(
      'Plic, ploc ! Il pleut. Le petit poussin regarde par la fenêtre.',
      'ぽつ、ぽつ！ あめ だ。 ひよこ さん、まど から おそと を みて います。',
    ), [chick(36, 66, T('Il pleut ! Je veux sortir !', 'あめ だ！ おそと に いきたい！'), { anim: 'hop' }),
      S('🪟', 70, 34, 'la fenêtre', 'まど', { size: 1.3 }), drop(62, 22), drop(80, 46)]),
    page('home', T(
      'Il met ses bottes jaunes. Une, deux !',
      'きいろ の ながぐつ を はこう。 いち、に！',
    ), [chick(32, 56, T('Mes belles bottes !', 'ぼく の ながぐつ！'), { anim: 'spin' }),
      boot(58, 76, 'Une !', 'いち！'), boot(78, 76, 'Deux !', 'に！')]),
    page('home', T(
      'Et son parapluie. Prêt ? On y va !',
      'それから かさ。 じゅんび できた？ しゅっぱつ！',
    ), [chick(34, 64, T('On y va !', 'しゅっぱつ！'), { anim: 'hop' }),
      S('☂️', 64, 40, 'le parapluie', 'かさ', { size: 1.4, anim: 'grow', says: T('Pouf ! Il s’ouvre !', 'ぱっ！ ひらいた！') }),
      S('🚪', 86, 56, 'la porte', 'ドア', { size: 1.2, says: T('Clic ! On sort !', 'がちゃ！ おそと へ！') })]),
    page('rain', T(
      'Oh, une flaque ! Le petit poussin saute dedans. Splash !',
      'あっ、みずたまり！ ひよこ さん、ジャンプ！ ばしゃん！',
    ), [chick(40, 56, T('Splash !', 'ばしゃん！'), { anim: 'hop', enter: 'left' }), puddle(46, 80),
      S('☂️', 80, 30, 'le parapluie', 'かさ', { size: 1.1 }), drop(20, 22)]),
    page('rain', T(
      'Encore des flaques ! Saute dans chaque flaque : splash, splash, splash !',
      'みずたまり、まだ ある よ！ ぜんぶ ジャンプ！ ばしゃ、ばしゃ、ばしゃん！',
    ), [puddle(20, 80), puddle(50, 82), puddle(80, 80),
      chick(50, 50, T('Encore ! Encore !', 'もっと！ もっと！'), { anim: 'hop' }), drop(84, 22)]),
    page('rain', T(
      'Qui est là ? Un escargot et une grenouille ! Eux aussi aiment la pluie.',
      'だれ か な？ かたつむり と カエル！ みんな も あめ が すき。',
    ), [prop('🐌', 26, 76, T('l’escargot', 'かたつむり'), { says: T('Salut, petit poussin !', 'やあ、ひよこ さん！'), anim: 'shake' }),
      prop('🐸', 72, 74, T('la grenouille', 'カエル'), { says: T('Croa croa ! Quelle belle pluie !', 'けろけろ！ いい あめ だ ね！'), anim: 'hop', size: 1.2 }),
      chick(48, 52, T('Bonjour, les amis !', 'おともだち だ！'), { anim: 'hop' })]),
    page('rain', T(
      'Le petit poussin pose un bateau sur la flaque. Il flotte ! Souffle dessus !',
      'ひよこ さん、みずたまり に ふね を うかべた。 ぷかぷか！ ふーっ と ふいて！',
    ), [S('⛵', 58, 72, 'le petit bateau', 'ふね', { says: T('Il flotte ! Fiou !', 'ぷかぷか！ ふーっ！'), anim: 'shake', size: 1.2 }),
      chick(28, 58, T('Fiou ! Vogue, petit bateau !', 'ふーっ！ すすめ、ふね！'), { anim: 'grow' }),
      prop('🐸', 84, 70, T('la grenouille', 'カエル'), { says: T('Je pousse aussi !', 'ぼく も おす よ！'), anim: 'hop', flip: true })]),
    page('meadow', T(
      'La pluie s’arrête. Le soleil revient. Le petit poussin est tout mouillé… et tout content !',
      'あめ が やんだ。 おひさま が でて きた。 ひよこ さん、びしょびしょ… でも にこにこ！',
    ), [S('☀️', 76, 22, 'le soleil', 'おひさま', { size: 1.4, anim: 'spin' }),
      chick(40, 64, T('Encore de la pluie demain !', 'あした も あめ が いい な！'), { anim: 'hop', size: 1.4 }),
      prop('🐌', 74, 78, T('l’escargot', 'かたつむり'), { says: T('À demain !', 'また あした！') })]),
  ],
  quiz: [
    ask(T('De quelle couleur sont les bottes ?', 'ながぐつ、なに いろ？'),
      [W('🔴', 'rouges', 'あか'), W('🔵', 'bleues', 'あお'), W('🟡', 'jaunes', 'きいろ')], 2),
    ask(T('Qu’est-ce qui fait splash ?', 'ばしゃん！ って なる の、どれ？'),
      [W('💦', 'la flaque', 'みずたまり'), W('🛏️', 'le lit', 'ベッド'), W('🧸', 'le nounours', 'ぬいぐるみ')], 0),
    ask(T('Qui aime la pluie aussi ?', 'あめ が すき な の、だれ？'),
      [W('🦁', 'le lion', 'ライオン'), W('🐸', 'la grenouille', 'カエル'), W('🐫', 'le chameau', 'ラクダ')], 1),
  ],
};
