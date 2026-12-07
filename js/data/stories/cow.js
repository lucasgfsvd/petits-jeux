// Little world, funny: a cow who wants to fly tries everything (BOUM !),
// the child picks balloons or slide, and a see-saw finally sends her up.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const cow = (x, y, says, extra = {}) => prop('🐄', x, y, T('Noisette', 'モモ'), { says, size: 1.5, anim: 'hop', ...extra });
const pig = (x, y, says, extra = {}) => prop('🐷', x, y, T('Gaston le cochon', 'ぶた の ブータ'), { says, size: 1.1, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const boom = (x, y) => S('💥', x, y, 'boum', 'ドスン', { says: T('BOUM !', 'ドスーン！'), anim: 'grow' });
const bird = (x, y, sfr, sja, extra = {}) => S('🐦', x, y, 'l’oiseau', 'とり', { says: T(sfr, sja), size: 0.8, ...extra });

export default {
  id: 'cow',
  cover: '🐄',
  title: T('Noisette veut voler', 'モモ、そら を とびたい'),
  pages: [
    page('meadow', T(
      'Voici Noisette, la vache. Elle mange de l’herbe. Elle regarde les oiseaux. « Moi aussi, je veux voler ! »',
      'うし の モモ です。 くさ を もぐもぐ。 とり を みて… 「モモ も そら を とびたい！」',
    ), [cow(40, 60, T('Je veux voler ! Meuh !', 'とびたい！ モー！')),
      bird(70, 22, 'Cui cui !', 'ピヨピヨ！', { anim: 'spin' }), bird(86, 34, 'Cui !', 'ピヨ！', { size: 0.6 }),
      S('🌾', 16, 80, 'l’herbe', 'くさ', { anim: 'shake' }), S('☀️', 14, 18, 'le soleil', 'たいよう', { anim: 'spin' })]),
    page('meadow', T(
      'Les oiseaux rigolent. « Une vache qui vole ? Hi hi hi ! Les vaches, ça ne vole pas ! »',
      'とり たち が わらいます。 「うし が とぶ？ くすくす！ うし、とべない よー！」',
    ), [bird(30, 26, 'Hi hi hi !', 'くすくす！', { anim: 'hop' }), bird(52, 18, 'Une vache qui vole ?', 'うし が とぶ？', { anim: 'hop' }),
      bird(74, 28, 'Ha ha ha !', 'あはは！', { anim: 'hop' }), cow(44, 66, T('Si, je vais voler !', 'とべる もん！'), { anim: 'shake' })]),
    page('meadow', T(
      'Noisette remue ses oreilles très vite. Flap flap flap ! Flap flap flap ! … Rien. Elle reste par terre.',
      'モモ が みみ を ぱたぱた。 ぱたぱた ぱたぱた！ … あれ？ とべない。',
    ), [cow(48, 62, T('Flap flap flap !', 'ぱたぱた ぱたぱた！'), { anim: 'shake' }),
      S('👂', 74, 36, 'l’oreille', 'みみ', { says: T('Flap flap !', 'ぱたぱた！'), anim: 'shake' }),
      S('🦋', 22, 28, 'le papillon', 'ちょうちょ', { says: T('Moi, je vole avec mes ailes !', 'わたし、はね で とぶ よ！'), anim: 'spin' })]),
    page('meadow', T(
      'Elle essaie de sauter. Un, deux, trois… SAUTE ! Boing… BOUM ! Sur les fesses !',
      'こんど、ジャンプ！ いち、に の… さん！ ぴょん… ドスン！ おしり から おちた！',
    ), [cow(46, 68, T('Aïe, mes fesses !', 'いたた、おしり が！'), { anim: 'shake' }), boom(46, 44),
      S('⭐', 66, 40, 'l’étoile', 'ほし', { size: 0.6, anim: 'spin', says: T('Ça tourne !', 'くらくら！') }),
      bird(80, 22, 'Raté ! Hi hi !', 'しっぱい！ くすくす！')]),
    page('farm', T(
      'Gaston le cochon arrive. « J’ai une idée ! Il te faut des ailes ! »',
      'ぶた の ブータ が きました。 「いい こと おもいついた！ はね を つけよう！」',
    ), [pig(60, 62, T('Il te faut des ailes !', 'はね が いる よ！'), { flip: true }),
      cow(28, 60, T('Des ailes ? Oh oui !', 'はね？ やった！')), S('💡', 62, 26, 'l’idée', 'アイデア', { anim: 'grow' })]),
    page('farm', T(
      'Ils fabriquent des ailes avec du carton, de la colle et plein de plumes. Colle, colle… c’est collé !',
      'ダンボール と のり と はね で、つばさ を つくります。 ぺたぺた、できた！',
    ), [S('📦', 24, 66, 'le carton', 'ダンボール', { anim: 'shake' }), S('🪶', 46, 46, 'la plume', 'はね', { anim: 'spin' }),
      S('🪶', 60, 70, 'la plume', 'はね', { anim: 'spin', size: 0.7 }), S('🧴', 74, 70, 'la colle', 'のり', { says: T('Ça colle !', 'ぺたぺた！') }),
      pig(84, 52, T('Et voilà, des ailes !', 'はい、つばさ！'), { flip: true })]),
    page('farm', T(
      'Noisette monte sur la botte de foin. Un, deux, trois… VOLE ! Flap flap… SPLASH ! Dans la boue !',
      'モモ が わら の やま に のぼって… いち、に の、さん！ ぱたぱた… ばしゃーん！ どろんこ の なか！',
    ), [cow(52, 70, T('Splash ! Beurk !', 'ばしゃーん！ うえー！'), { anim: 'shake' }),
      S('💦', 52, 46, 'la boue', 'どろ', { says: T('SPLASH !', 'ばしゃーん！'), anim: 'grow' }),
      S('🌾', 20, 52, 'la botte de foin', 'わら の やま', { size: 1.6 }), S('🪶', 80, 30, 'la plume', 'はね', { anim: 'spin' })]),
    page('farm', T(
      'Gaston rigole. « Tu es toute marron ! Tu ressembles à un cochon ! » Groin groin, meuh meuh !',
      'ブータ が わらう。 「ちゃいろ に なった！ ぶた みたい！」 ブーブー、モーモー！',
    ), [pig(30, 62, T('Groin groin ! Ha ha !', 'ブーブー！ あはは！'), { anim: 'hop' }),
      cow(62, 60, T('Meuh ! Je ne suis pas un cochon !', 'モー！ ぶた じゃ ない よ！'), { anim: 'shake' }),
      S('🐽', 84, 30, 'le groin', 'ぶた の はな', { says: T('Groin !', 'ブー！'), size: 0.8 })]),
    choice('farm', T(
      'Noisette ne s’arrête pas ! Qu’est-ce qu’elle essaie maintenant ? Les ballons ou le toboggan ? Touche une image !',
      'モモ、まだ まだ がんばる！ つぎ、なに に する？ ふうせん？ すべりだい？ えらんで ね！',
    ), [
      option('🎈', T('les ballons', 'ふうせん'), [
        page('sky', T(
          'Noisette attache dix ballons à sa queue. Elle monte… un peu… un tout petit peu… Elle vole !',
          'モモ が しっぽ に ふうせん を とお こ つけました。 ふわっ… すこし… ちょっと だけ… とんだ！',
        ), [cow(50, 66, T('Je vole ! Meuh !', 'とんでる！ モー！'), { anim: 'grow' }),
          S('🎈', 38, 24, 'le ballon', 'ふうせん', { anim: 'hop' }), S('🎈', 52, 16, 'le ballon', 'ふうせん', { anim: 'hop' }),
          S('🎈', 66, 24, 'le ballon', 'ふうせん', { anim: 'hop' }), bird(86, 40, 'Oh ! Une vache en l’air !', 'えっ！ うし が そら に！')]),
        page('sky', T(
          'Mais un oiseau pique les ballons avec son bec. POP ! POP ! POP ! Noisette redescend… BOUM !',
          'でも とり が くちばし で つんつん。 パン！ パン！ パン！ モモ、おちて… ドスン！',
        ), [bird(40, 24, 'Oups ! Pardon !', 'あっ、ごめん！', { anim: 'shake' }),
          S('💥', 60, 30, 'pop', 'パン', { says: T('POP ! POP ! POP !', 'パン！ パン！ パン！'), anim: 'grow' }),
          cow(50, 70, T('Oh non ! BOUM !', 'あーあ！ ドスン！'), { anim: 'shake' })]),
      ]),
      option('🛝', T('le toboggan', 'すべりだい'), [
        page('meadow', T(
          'Noisette monte en haut du grand toboggan. Elle glisse vite, vite, vite… Wiiiii ! Et hop, elle s’envole !',
          'モモ が おおきな すべりだい の うえ へ。 すー、すー、すー… ひゃっほー！ ぴょーん、とんだ！',
        ), [S('🛝', 36, 58, 'le toboggan', 'すべりだい', { size: 2.2 }),
          cow(66, 36, T('Wiiiii ! Je vole !', 'ひゃっほー！ とんでる！'), { anim: 'spin' }), bird(86, 20, 'Oh là là !', 'わあ！')]),
        page('farm', T(
          'Elle vole… une seconde… deux secondes… BOUM ! Dans le foin ! Il y a de la paille partout.',
          'いち びょう… に びょう… ドスン！ わら の なか！ わら だらけ！',
        ), [cow(50, 66, T('Atchoum ! Du foin dans le nez !', 'はっくしょん！ はな に わら が！'), { anim: 'shake' }),
          S('🌾', 30, 70, 'le foin', 'わら', { size: 1.4, anim: 'shake' }), boom(68, 40)]),
      ]),
    ], [bird(50, 18, 'Choisis !', 'どっち？', { anim: 'hop' })]),
    page('farm', T(
      'Noisette est triste. « Je ne volerai jamais. » Gaston dit : « Viens, on joue à la bascule ! »',
      'モモ、しょんぼり。 「やっぱり とべない…」 ブータ が いいます。 「シーソー で あそぼう！」',
    ), [cow(30, 62, T('Je ne volerai jamais…', 'とべない よ…'), { anim: 'shake' }),
      pig(66, 62, T('Viens jouer !', 'あそぼう！'), { flip: true }), S('💧', 36, 36, 'la larme', 'なみだ', { size: 0.6 })]),
    page('farm', T(
      'Noisette s’assoit d’un côté. De l’autre côté, tous ses amis sautent en même temps ! Un, deux, trois… HOP !',
      'モモ が シーソー の かたほう に すわります。 はんたいがわ に、みんな が いっせい に ジャンプ！ いち、に の、さん！',
    ), [cow(22, 56, T('Prête !', 'いい よ！')), S('🪵', 50, 72, 'la bascule', 'シーソー', { size: 2.4 }),
      pig(70, 40, T('Un, deux, trois !', 'いち、に の、さん！'), { enter: 'top' }),
      S('🐑', 82, 34, 'le mouton', 'ひつじ', { enter: 'top', says: T('Bêêê… HOP !', 'メェー… えい！') }),
      S('🐴', 90, 54, 'le cheval', 'うま', { enter: 'right', says: T('Hiii… HOP !', 'ヒヒーン… えい！') })]),
    page('sky', T(
      'Noisette s’envole ! Haut, haut, très haut ! « Meuuuuuh ! » Elle vole vraiment !',
      'モモ、とんだ！ たかく、たかく、もっと たかく！ 「モーーー！」 ほんとう に とんでる！',
    ), [cow(50, 50, T('Meuuuuuh ! Je vole !', 'モーーー！ とんでる！'), { anim: 'spin', enter: 'bottom' }),
      S('☁️', 20, 30, 'le nuage', 'くも'), S('☁️', 80, 66, 'le nuage', 'くも', { size: 0.8 }), S('☀️', 86, 14, 'le soleil', 'たいよう')]),
    page('sky', T(
      'Elle passe à côté des oiseaux. « Bonjour, les oiseaux ! » Les oiseaux ouvrent de grands yeux. Une vache qui vole !',
      'とり たち の よこ を びゅーん。 「やっほー、とり さん！」 とり たち、びっくり！ うし が とんでる！',
    ), [cow(40, 50, T('Bonjour, les oiseaux !', 'やっほー、とり さん！'), { flip: true }),
      bird(70, 30, 'Oh ! Une vache qui vole !', 'えー！ うし が とんでる！', { anim: 'shake' }),
      bird(84, 52, 'Incroyable !', 'すごーい！', { anim: 'shake' }), S('😲', 66, 72, 'la surprise', 'びっくり', { size: 0.8, anim: 'grow' })]),
    page('sky', T(
      'Noisette atterrit sur un nuage tout doux. Pouf ! C’est comme un gros coussin.',
      'モモ が ふわふわ の くも の うえ に… ぽふっ！ おおきな クッション みたい。',
    ), [S('☁️', 50, 66, 'le nuage', 'くも', { size: 3, says: T('Pouf ! C’est doux !', 'ぽふっ！ ふわふわ！'), anim: 'grow' }),
      cow(50, 44, T('Que c’est doux !', 'ふわふわ！')), bird(84, 22, 'Bienvenue sur le nuage !', 'くも に ようこそ！')]),
    page('sky', T(
      'Noisette regarde en bas. La ferme est toute petite. Oh là là, c’est haut ! « Au secours ! Je veux descendre ! »',
      'モモ が した を みると… ぼくじょう が ちっちゃい！ わあ、たかい！ 「たすけて！ おりたい よー！」',
    ), [cow(50, 44, T('Au secours !', 'たすけてー！'), { anim: 'shake' }),
      S('☁️', 50, 64, 'le nuage', 'くも', { size: 2.6 }), S('🏡', 80, 88, 'la ferme', 'ぼくじょう', { size: 0.5 }),
      bird(20, 26, 'Ne t’inquiète pas !', 'だいじょうぶ！')]),
    page('sky', T(
      'Un oiseau apporte un parapluie. Noisette l’ouvre et saute. Elle descend tout doucement… Flotte, flotte, flotte…',
      'とり が かさ を もって きました。 モモ、かさ を ひらいて ジャンプ！ ゆーら、ゆーら、ゆっくり おりる。',
    ), [S('☂️', 50, 26, 'le parapluie', 'かさ', { size: 1.6, anim: 'shake' }),
      cow(50, 56, T('Flotte, flotte !', 'ゆーら ゆーら！'), { anim: 'shake' }), bird(78, 22, 'Bon voyage !', 'いってらっしゃい！')]),
    page('farm', T(
      'Et elle atterrit… SPLASH ! En plein dans la mare aux canards ! « Coin coin ! » crient les canards.',
      'そして… ばっしゃーん！ あひる の いけ に まっさかさま！ 「ガーガー！」',
    ), [cow(48, 64, T('Splash ! Meuh !', 'ばっしゃーん！ モー！'), { anim: 'shake' }),
      S('💦', 48, 42, 'l’eau', 'みず', { says: T('SPLASH !', 'ばっしゃーん！'), anim: 'grow' }),
      S('🦆', 20, 74, 'le canard', 'あひる', { says: T('Coin coin ! Une vache !', 'ガーガー！ うし だ！'), anim: 'hop' }),
      S('🦆', 82, 76, 'le canard', 'あひる', { says: T('Coin ! Coin !', 'ガー！ ガー！'), anim: 'hop', flip: true })]),
    page('farm', T(
      'Tout le monde rit. Noisette rit aussi, toute mouillée. « J’ai volé ! J’ai vraiment volé ! »',
      'みんな で わらいました。 びしょぬれ の モモ も わらう。 「とんだ よ！ ほんとう に とんだ！」',
    ), [cow(46, 60, T('J’ai volé ! Meuh !', 'とんだ よ！ モー！'), { anim: 'hop' }),
      pig(20, 66, T('Bravo, Noisette !', 'すごい ね、モモ！'), { flip: true }),
      bird(76, 24, 'Bravo ! Cui cui !', 'すごい！ ピヨピヨ！'), S('🎉', 82, 66, 'la fête', 'おいわい', { anim: 'spin' })]),
    page('sea', T(
      'Le soir, Noisette regarde un poisson dans la mare. Elle a une nouvelle idée… « Demain, je veux nager sous l’eau comme un poisson ! » Oh non, Noisette !',
      'ゆうがた、モモ が いけ の さかな を じーっ。 また おもいついた！ 「あした、さかな みたい に およぎたい！」 えー、モモ！',
    ), [cow(30, 30, T('Demain, je nage !', 'あした、およぐ！'), { anim: 'hop' }),
      S('🐟', 60, 64, 'le poisson', 'さかな', { says: T('Une vache qui nage ? Glou glou !', 'うし が およぐ？ ぶくぶく！'), anim: 'spin' }),
      S('🤿', 80, 26, 'le masque', 'ゴーグル', { anim: 'shake' }), S('🫧', 40, 76, 'les bulles', 'あわ', { anim: 'grow' })]),
  ],
  quiz: [
    ask(T('Avec quoi Noisette a fait ses ailes ?', 'モモ の つばさ、なに で つくった？'),
      [W('🍌', 'des bananes', 'バナナ'), W('🪶', 'des plumes', 'はね'), W('🧦', 'des chaussettes', 'くつした')], 1),
    ask(T('Avec quoi Noisette est descendue du nuage ?', 'モモ、なに で くも から おりた？'),
      [W('☂️', 'un parapluie', 'かさ'), W('🚗', 'une voiture', 'くるま'), W('🪜', 'une échelle', 'はしご')], 0),
    ask(T('Où Noisette est-elle tombée à la fin ?', 'さいご に モモ が おちた の、どこ？'),
      [W('🛏️', 'dans le lit', 'ベッド'), W('🌳', 'dans l’arbre', 'き'), W('🦆', 'dans la mare', 'いけ')], 2),
  ],
};
