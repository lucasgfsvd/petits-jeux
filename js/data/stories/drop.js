// Big world: the water cycle as a journey. A raindrop falls on a flower, goes
// by the stream or through a tree (the child picks), reaches the sea, rises
// with the sun, snows on the mountain… and may end up in your glass.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const drop = (x, y, says, extra = {}) => prop('💧', x, y, T('la petite goutte', 'しずく'), { says, size: 1.2, anim: 'hop', ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const flake = (x, y, fr, ja) => S('❄️', x, y, 'le flocon', 'ゆき', { says: T(fr, ja), anim: 'spin', size: 0.9 });

export default {
  id: 'drop',
  cover: '💧',
  title: T('Le voyage de la petite goutte', 'しずく の たび'),
  pages: [
    page('sky', T(
      'Tout là-haut, dans un gros nuage gris, vit une petite goutte d’eau. Elle veut voir le monde !',
      'そら の たかい ところ、おおきな くも の なか に、ちいさな しずく が いました。 せかい を みて みたい な！',
    ), [S('🌧️', 46, 34, 'le nuage', 'くも', { size: 2, anim: 'shake', says: T('Je suis plein de gouttes !', 'しずく で いっぱい！') }),
      drop(46, 64, T('Je veux voir le monde !', 'せかい を みたい！')),
      S('🐦', 84, 56, 'l’oiseau', 'ことり', { says: T('Cui cui !', 'ぴぴっ！'), flip: true })]),
    page('rain', T(
      'Plic ! La petite goutte tombe du nuage avec plein d’amies. C’est la pluie !',
      'ぽつん！ しずく、くも から おちた。 おともだち も いっぱい。 あめ だ！',
    ), [drop(30, 30, T('Youpiii !', 'わーい！'), { enter: 'top' }),
      S('💧', 52, 46, 'la goutte', 'しずく', { says: T('Plic !', 'ぽつ！'), enter: 'top' }),
      S('💧', 72, 24, 'la goutte', 'しずく', { says: T('Ploc !', 'ぽつ！'), enter: 'top' }),
      S('☂️', 80, 68, 'le parapluie', 'かさ', { size: 1.3, anim: 'shake', says: T('Ploc, ploc, ploc !', 'ぽつ、ぽつ、ぽつ！') })]),
    page('garden', T(
      'Elle atterrit sur une fleur. L’abeille dit : « Merci, la pluie ! Ma fleur avait soif ! »',
      'おはな の うえ に ぽとん。 ミツバチ が いいます：「ありがとう、あめ さん！ おはな、のど が かわいて いた の！」',
    ), [S('🌷', 46, 68, 'la fleur', 'おはな', { size: 1.6, anim: 'grow', says: T('Ahh, merci !', 'ああ、おいしい！') }),
      drop(46, 40, T('Bonjour, la fleur !', 'おはな さん、やあ！')),
      prop('🐝', 76, 36, T('l’abeille', 'ミツバチ'), { says: T('Merci, la pluie !', 'ありがとう、あめ さん！'), anim: 'shake', flip: true })]),
    choice('garden', T(
      'La goutte glisse par terre. Où va-t-elle ? Dans le ruisseau, ou dans la terre, vers les racines de l’arbre ? Choisis !',
      'しずく、じめん に すべりおちた。 どこ へ いく？ おがわ？ それとも つち の なか、き の ねっこ？ えらんで！',
    ), [
      option('🏞️', T('le ruisseau', 'おがわ'), [
        page('pond', T(
          'Dans le ruisseau, la petite goutte nage avec les poissons. Glou glou ! Le ruisseau devient une grande rivière.',
          'おがわ で、しずく が さかな と いっしょ に およぐ。 すいすい！ おがわ が おおきな かわ に なった。',
        ), [drop(30, 74, T('Je nage !', 'およいで いる よ！')),
          prop('🐟', 60, 76, T('le poisson', 'さかな'), { says: T('Glou glou ! Viens !', 'すいすい！ おいで！'), anim: 'shake' }),
          S('🦆', 82, 60, 'le canard', 'アヒル', { says: T('Coin coin !', 'がーがー！') })]),
      ]),
      option('🌳', T('l’arbre', 'き'), [
        page('garden', T(
          'L’arbre boit la goutte par ses racines. Slurp ! Elle monte jusqu’à une feuille… puis elle retombe dans la rivière. Plouf !',
          'き が ねっこ から しずく を ごくごく。 ずーっと のぼって、はっぱ まで… それから ぽちゃん、かわ に おちた！',
        ), [S('🌳', 50, 44, 'l’arbre', 'き', { size: 2.2, says: T('Slurp ! J’avais soif !', 'ごくごく！ のど が かわいて いた の！'), anim: 'shake' }),
          drop(70, 30, T('Je monte, je monte !', 'のぼる、のぼる！'), { size: 0.9 }),
          S('🍃', 30, 26, 'la feuille', 'はっぱ', { anim: 'spin' })]),
      ]),
    ]),
    page('sea', T(
      'La rivière court jusqu’à la mer. La mer est immense, et salée ! La petite goutte joue dans les vagues avec la baleine.',
      'かわ が うみ まで ながれて いく。 うみ、ひろーい！ しょっぱい！ しずく、くじら と なみ で あそぶ。',
    ), [prop('🐳', 60, 62, T('la baleine', 'くじら'), { says: T('Pfouuu ! Bienvenue !', 'ぷしゅーっ！ ようこそ！'), size: 1.8, anim: 'grow' }),
      drop(26, 50, T('C’est salé !', 'しょっぱい！')), S('🌊', 84, 82, 'la vague', 'なみ', { anim: 'shake' })]),
    page('beach', T(
      'Le soleil chauffe. La goutte devient légère, légère… et s’envole vers le ciel ! C’est la vapeur.',
      'おひさま が ぽかぽか。 しずく、かるく かるく なって… そら へ ふわふわ！ すいじょうき に なった。',
    ), [S('☀️', 78, 20, 'le soleil', 'おひさま', { size: 1.4, anim: 'spin', says: T('Je réchauffe tout !', 'ぽかぽか！') }),
      drop(40, 26, T('Je vole !', 'ふわふわ とぶ よ！'), { enter: 'bottom', anim: 'grow' }),
      S('🐚', 24, 80, 'le coquillage', 'かいがら'), S('🦀', 66, 82, 'le crabe', 'カニ', { says: T('Au revoir, petite goutte !', 'しずく さん、ばいばい！'), anim: 'shake' })]),
    page('snow', T(
      'Là-haut, il fait très froid. Brrr ! La goutte devient… un flocon de neige ! Elle tombe sur la montagne.',
      'うえ の ほう、とても さむい。 ぶるぶる！ しずく が… ゆき に なった！ やま に ふわり。',
    ), [S('🏔️', 60, 44, 'la montagne', 'やま', { size: 2.2 }),
      flake(26, 30, 'Je suis un flocon !', 'ゆき に なった よ！'), S('⛷️', 80, 74, 'le skieur', 'スキー', { says: T('Youhou !', 'やっほー！'), anim: 'hop' })]),
    page('snow', T(
      'Il neige ! Compte les flocons avec elle : un, deux, trois, quatre, cinq !',
      'ゆき が ふって きた！ いっしょ に かぞえよう：いち、に、さん、よん、ご！',
    ), [flake(14, 30, 'Un !', 'いち！'), flake(32, 52, 'Deux !', 'に！'), flake(50, 28, 'Trois !', 'さん！'),
      flake(68, 52, 'Quatre !', 'よん！'), flake(86, 30, 'Cinq !', 'ご！'),
      S('⛄', 50, 78, 'le bonhomme de neige', 'ゆきだるま', { says: T('Cinq flocons !', 'いつつ！'), anim: 'hop' })]),
    page('meadow', T(
      'Au printemps, la neige fond. La petite goutte descend de la montagne… pour un nouveau voyage !',
      'はる に なって、ゆき が とけた。 しずく、やま から ながれて… また あたらしい たび へ！',
    ), [drop(36, 62, T('C’est reparti !', 'また しゅっぱつ！'), { enter: 'left' }),
      S('🌸', 70, 70, 'la fleur', 'さくら', { anim: 'spin' }), S('🦋', 76, 30, 'le papillon', 'ちょうちょ', { anim: 'hop' })]),
    page('home', T(
      'Et peut-être qu’un jour, elle arrivera dans ton verre ! Glou glou ! Bonjour, petite goutte !',
      'いつか きみ の コップ に くる かも！ ごくごく！ やあ、しずく さん！',
    ), [S('🚰', 30, 40, 'le robinet', 'すいどう', { anim: 'shake', says: T('Glou glou !', 'じゃー！') }),
      drop(30, 66, T('Coucou, c’est moi !', 'やあ、ぼく だよ！'), { enter: 'top' }),
      S('🥛', 62, 66, 'le verre', 'コップ', { size: 1.2, anim: 'grow', says: T('Un verre d’eau !', 'おみず、どうぞ！') })]),
  ],
  quiz: [
    ask(T('D’où tombe la goutte au début ?', 'さいしょ、しずく どこ から おちた？'),
      [W('☁️', 'du nuage', 'くも'), W('🌳', 'de l’arbre', 'き'), W('🐳', 'de la baleine', 'くじら')], 0),
    ask(T('Qui fait monter la goutte dans le ciel ?', 'しずく を そら へ のぼらせた の、なに？'),
      [W('🌙', 'la lune', 'つき'), W('☀️', 'le soleil', 'おひさま'), W('❄️', 'la neige', 'ゆき')], 1),
    ask(T('Quand il fait très froid, la goutte devient…', 'とても さむい と、しずく が なる の…'),
      [W('🔥', 'du feu', 'ひ'), W('🌸', 'une fleur', 'はな'), W('❄️', 'un flocon', 'ゆき')], 2),
  ],
};
