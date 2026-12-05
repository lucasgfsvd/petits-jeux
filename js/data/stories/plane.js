// Big world: a family flies to see grandma — reassuring and fun before a long flight.
import { T, W, prop, page, ask } from './kit.js';

const kid = (x, y, says, extra = {}) => prop('🧒', x, y, T('l’enfant', 'こども'), { says, ...extra });

export default {
  id: 'plane',
  cover: '✈️',
  title: T('Le grand voyage en avion', 'ひこうき の たび'),
  pages: [
    page('home', T(
      'Aujourd’hui, c’est un grand jour ! Nous partons en avion voir Mamie. On met les habits dans la valise.',
      'きょう、とくべつ な ひ！ ひこうき で おばあちゃん に あい に いきます。 ふく を スーツケース に いれよう。',
    ), [kid(30, 60, T('Je prends mon doudou !', 'ぬいぐるみ も もって いく！')),
      prop('🧳', 62, 66, T('la valise', 'スーツケース'), { size: 1.3, anim: 'shake' }),
      prop('👕', 80, 40, T('le tee-shirt', 'Tシャツ'), { size: 0.8 }),
      prop('🧸', 48, 38, T('le doudou', 'ぬいぐるみ'), { size: 0.8, anim: 'spin' })]),
    page('airport', T(
      'Voici l’aéroport. Il est très grand ! On montre les billets et on attend notre avion.',
      'くうこう に つきました。 とっても ひろい ね！ チケット を みせて、ひこうき を まちます。',
    ), [kid(22, 72, T('Regarde, les avions !', 'みて、ひこうき が いっぱい！'), { flip: true }),
      prop('👩', 38, 66, T('maman', 'ママ'), { says: T('Restons ensemble, mon chéri.', 'いっしょ に いよう ね。') }),
      prop('🎟️', 58, 72, T('le billet', 'チケット'), { anim: 'grow' }),
      prop('✈️', 75, 25, T('l’avion', 'ひこうき'), { size: 1.3, enter: 'right' }),
      prop('🕐', 88, 62, T('l’horloge', 'とけい'), { size: 0.8 })]),
    page('airport', T(
      'On monte dans l’avion. On s’assoit et on attache la ceinture. Clic !',
      'ひこうき に のりました。 せき に すわって、シートベルト を しめます。 カチッ！',
    ), [kid(35, 62, T('Clic ! Ma ceinture est attachée.', 'カチッ！ シートベルト、しめた よ。')),
      prop('💺', 60, 66, T('le siège', 'ざせき'), { size: 1.2 }),
      prop('🧑‍✈️', 82, 60, T('le pilote', 'パイロット'), { says: T('Bonjour ! Je suis le pilote. Bon voyage !', 'こんにちは！ パイロット です。 よい たび を！'), enter: 'right' }),
      prop('🪟', 18, 35, T('le hublot', 'まど'), { size: 0.9 })]),
    page('sky', T(
      'Vroum ! L’avion roule très vite, puis il décolle. Nous montons haut dans le ciel !',
      'ゴーッ！ ひこうき が はやく はしって、そら へ とびました。 たかい たかい！',
    ), [prop('✈️', 50, 50, T('l’avion', 'ひこうき'), { size: 1.6, enter: 'left', says: T('Vroum ! On décolle !', 'ゴーッ！ とびたつ よ！') }),
      prop('☀️', 85, 18, T('le soleil', 'たいよう'), { anim: 'spin' }),
      prop('🏙️', 20, 85, T('la ville', 'まち'), { size: 0.9 })]),
    page('sky', T(
      'Par le hublot, on voit des nuages tout blancs. On dirait de la barbe à papa !',
      'まど から しろい くも が みえます。 わたあめ みたい！',
    ), [prop('☁️', 22, 30, T('le nuage', 'くも'), { anim: 'grow', enter: 'left' }),
      prop('☁️', 52, 55, T('le nuage', 'くも'), { size: 1.3, anim: 'grow' }),
      prop('☁️', 80, 32, T('le nuage', 'くも'), { anim: 'grow', enter: 'right' }),
      prop('🐦', 36, 72, T('l’oiseau', 'とり'), { says: T('Cui cui ! Bonjour l’avion !', 'ぴよぴよ！ ひこうき さん、こんにちは！'), size: 0.7, enter: 'left' })]),
    page('sea', T(
      'Tout en bas, il y a la mer bleue et des bateaux tout petits. Plus loin, on voit des montagnes.',
      'した に あおい うみ と ちいさな ふね が みえます。 とおく に やま も みえる よ。',
    ), [prop('✈️', 50, 18, T('l’avion', 'ひこうき'), { enter: 'left' }),
      prop('⛵', 25, 72, T('le bateau', 'ふね'), { size: 0.7, anim: 'shake' }),
      prop('🐳', 62, 80, T('la baleine', 'くじら'), { says: T('Pfff ! Je fais une fontaine !', 'プシュー！ しお を ふく よ！') }),
      prop('🏔️', 85, 48, T('la montagne', 'やま'), { size: 1.2 })]),
    page('home', T(
      'C’est l’heure du repas. Il y a du riz, du pain et un petit gâteau. Miam !',
      'ごはん の じかん です。 ごはん と パン と ちいさな ケーキ。 おいしい！',
    ), [kid(22, 62, T('Miam, j’ai faim !', 'いただきます！'), { flip: true }),
      prop('🍚', 45, 64, T('le riz', 'ごはん'), { anim: 'hop' }),
      prop('🍞', 62, 64, T('le pain', 'パン')),
      prop('🍰', 79, 64, T('le gâteau', 'ケーキ'), { anim: 'grow' }),
      prop('🧃', 60, 30, T('le jus', 'ジュース'), { size: 0.8 })]),
    page('night', T(
      'Dehors, il fait nuit. On voit la lune et les étoiles. On met une couverture et on fait dodo.',
      'そと が くらく なりました。 つき と ほし が みえます。 もうふ を かけて、おやすみ。',
    ), [prop('🌙', 78, 22, T('la lune', 'つき'), { size: 1.2, says: T('Bonne nuit, petit voyageur !', 'おやすみ、ちいさな たびびと さん！') }),
      prop('⭐', 22, 20, T('l’étoile', 'ほし'), { anim: 'spin' }),
      prop('⭐', 45, 35, T('l’étoile', 'ほし'), { anim: 'spin', size: 0.7 }),
      prop('😴', 40, 72, T('l’enfant qui dort', 'ねて いる こども'), { says: T('Zzz… zzz…', 'すー… すー…') }),
      prop('✈️', 70, 62, T('l’avion', 'ひこうき'), { size: 0.9 })]),
    page('sky', T(
      'Le matin, l’avion descend doucement. Boum ! Les roues touchent la piste. Nous sommes arrivés !',
      'あさ に なりました。 ひこうき が ゆっくり おりて いきます。 ドン！ つきました！',
    ), [prop('🌅', 18, 25, T('le lever du soleil', 'あさひ'), { anim: 'grow' }),
      prop('🛬', 55, 55, T('l’avion qui atterrit', 'ちゃくりく する ひこうき'), { size: 1.6, enter: 'right', says: T('Boum ! Atterrissage !', 'ドン！ ちゃくりく！') }),
      prop('🏠', 85, 82, T('la maison', 'いえ'), { size: 0.8 })]),
    page('home', T(
      'Mamie nous attend avec un grand sourire. Elle nous fait un gros câlin. Quel beau voyage !',
      'おばあちゃん が にこにこ まって いました。 ぎゅー！ すてき な たび だった ね！',
    ), [kid(32, 64, T('Mamie ! Je suis venu en avion !', 'おばあちゃん！ ひこうき で きた よ！'), { flip: true }),
      prop('👵', 62, 60, T('Mamie', 'おばあちゃん'), { size: 1.3, enter: 'right', says: T('Bienvenue, mon trésor ! Tu as fait un beau voyage ?', 'よく きた ね！ たび、たのしかった？') }),
      prop('❤️', 47, 30, T('le cœur', 'ハート'), { anim: 'grow' }),
      prop('🎁', 84, 74, T('le cadeau', 'プレゼント'), { anim: 'shake' })]),
  ],
  quiz: [
    ask(T('Dans quoi met-on les habits pour voyager ?', 'ふく を いれる の、どれ？'),
      [W('🎒', 'le sac à dos', 'リュック'), W('🧳', 'la valise', 'スーツケース'), W('🧺', 'le panier', 'かご')], 1),
    ask(T('Qu’est-ce qu’on voit dans le ciel la nuit ?', 'よる の そら に みえる の、どれ？'),
      [W('🌈', 'l’arc-en-ciel', 'にじ'), W('☀️', 'le soleil', 'たいよう'), W('🌙', 'la lune', 'つき')], 2),
    ask(T('Qui nous attend à l’arrivée ?', 'まって いた の、だれ？'),
      [W('👵', 'Mamie', 'おばあちゃん'), W('🧑‍✈️', 'le pilote', 'パイロット'), W('🐳', 'la baleine', 'くじら')], 0),
  ],
};
