// Big world, funny, in 3 chapters: the washing machine swallows one sock of
// every pair; Léon visits the land of lost socks… and then Papa's pants go.
import { T, W, prop, page, ask, chapter, choice, option } from './kit.js';

const leon = (x, y, says, extra = {}) => prop('👦', x, y, T('Léon', 'レオ'), { says, ...extra });
const machine = (x, y, says, extra = {}) => prop('🫧', x, y, T('Glouglou', 'グルグル'), { says, size: 1.3, anim: 'shake', ...extra });
const washer = (x, y, says, extra = {}) => prop('🧺', x, y, T('le panier à linge', 'せんたくかご'), { says, ...extra });
const mini = (x, y, says, extra = {}) => prop('🧦', x, y, T('Chaussinette', 'ソッくん'), { says, anim: 'hop', hue: 245, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const gloup = (x, y) => S('💥', x, y, 'gloup', 'ごっくん', { says: T('GLOUP !', 'ごっくん！'), anim: 'grow' });
const sock = (x, y, fr, ja, extra = {}) => S('🧦', x, y, fr, ja, { anim: 'spin', ...extra });

export default {
  id: 'socks',
  cover: '🧦',
  title: T('Glouglou, la machine gourmande', 'くいしんぼう の グルグル'),
  pages: [
    chapter(T('La machine gourmande', 'くいしんぼう の せんたくき'), page('laundry', T(
      'Chez Léon, il y a une machine à laver. Elle s’appelle Glouglou. Elle tourne, elle mousse et elle chante : glou glou glou !',
      'レオ の いえ に、せんたくき が あります。 なまえ、グルグル。 まわって、あわあわ、うたいます：グルグル グルグル！',
    ), [machine(50, 56, T('Glou glou glou !', 'グルグル グルグル！'), { size: 2.2 }),
      leon(18, 62, T('Bonjour, Glouglou !', 'おはよう、グルグル！'), { flip: true }),
      washer(82, 74, T('Plein de linge sale !', 'よごれもの、いっぱい！')), S('🧴', 84, 40, 'la lessive', 'せんざい', { size: 0.8 })])),
    page('laundry', T(
      'Lundi, Léon met deux chaussettes rouges dans Glouglou. Glou glou glou… Quand la machine s’arrête, il n’en reste qu’une ! GLOUP !',
      'げつようび、レオ が あかい くつした を ふたつ いれました。 グルグル… とまったら、ひとつ しか ない！ ごっくん！',
    ), [machine(46, 56, T('Gloup ! Miam !', 'ごっくん！ おいしい！'), { size: 2 }),
      sock(78, 70, 'la chaussette rouge', 'あかい くつした', { hue: -35, says: T('Où est ma jumelle ?', 'ぼく の かたほう、どこ？') }),
      leon(16, 62, T('Il en manque une !', 'ひとつ たりない！'), { flip: true }), gloup(48, 24)]),
    page('laundry', T(
      'Mardi, deux chaussettes bleues… GLOUP ! Plus qu’une ! Mercredi, deux chaussettes à rayures… GLOUP ! Plus qu’une ! Tu le dis avec moi ? GLOUP !',
      'かようび、あおい くつした ふたつ… ごっくん！ ひとつ だけ！ すいようび、しましま の くつした… ごっくん！ ひとつ だけ！ いっしょ に いって！ ごっくん！',
    ), [machine(46, 56, T('GLOUP ! GLOUP !', 'ごっくん！ ごっくん！'), { size: 2 }),
      sock(20, 34, 'la chaussette bleue', 'あおい くつした', { hue: 185, says: T('Toute seule !', 'ひとり ぼっち！') }),
      sock(80, 34, 'la chaussette à rayures', 'しましま の くつした', { says: T('Toute seule aussi !', 'ぼく も ひとり！') }),
      gloup(46, 20), leon(84, 72, T('Encore ?!', 'また？！'), { size: 0.9, anim: 'shake' })]),
    page('bedroom', T(
      'Le tiroir de Léon est plein de chaussettes toutes seules : une verte, une jaune, une à pois, et sa préférée, celle avec un dinosaure. Où sont passées les autres ?',
      'レオ の ひきだし、かたほう だけ の くつした で いっぱい。 みどり、きいろ、みずたま、そして だいすき な きょうりゅう の くつした。 のこり、どこ？',
    ), [S('🗄️', 50, 62, 'le tiroir', 'ひきだし', { size: 1.8 }),
      sock(30, 30, 'la chaussette verte', 'みどり の くつした', { hue: 85 }), sock(50, 24, 'la chaussette à pois', 'みずたま の くつした', { hue: 20 }),
      S('🦖', 72, 30, 'la chaussette dinosaure', 'きょうりゅう の くつした', { says: T('Rrraaah ! Ma jumelle me manque !', 'ガオー！ かたほう に あいたい！'), anim: 'hop' }),
      leon(16, 70, T('Où sont les autres ?', 'のこり、どこ？'), { flip: true })]),
    page('laundry', T(
      'Léon tape sur la machine. Toc toc toc ! « Glouglou, tu manges mes chaussettes ? » Glouglou fait un énorme rot : BRRROUAP !',
      'レオ が せんたくき を とんとん。 「グルグル、くつした たべた でしょ？」 グルグル、おおきな げっぷ：ゲェェップ！',
    ), [leon(20, 62, T('Toc toc toc ! Tu manges mes chaussettes ?', 'とんとん！ くつした、たべた？'), { flip: true }),
      machine(54, 56, T('BRRROUAP ! Pardon…', 'ゲェェップ！ しつれい…'), { size: 2 }),
      S('🫧', 76, 24, 'les bulles', 'あわ', { anim: 'grow', says: T('Blop blop !', 'ぷくぷく！') }), S('😳', 84, 62, 'la surprise', 'びっくり', { size: 0.8 })]),
    page('night', T(
      'La nuit, Léon entend un bruit dans son tiroir. Gratte, gratte… Une petite chaussette violette sort la tête. Elle a des yeux et une bouche !',
      'よる、ひきだし から おと が… かりかり、かりかり… むらさき の ちいさな くつした が かお を だしました。 め と くち が ある！',
    ), [mini(56, 50, T('Coucou !', 'やあ！'), { enter: 'bottom' }), S('🗄️', 56, 74, 'le tiroir', 'ひきだし', { size: 1.4 }),
      leon(20, 66, T('Une chaussette qui parle ?!', 'くつした が しゃべった？！'), { flip: true, anim: 'shake' }),
      S('🌙', 84, 18, 'la lune', 'つき')]),
    page('night', T(
      '« Chut ! Je m’appelle Chaussinette. Tu veux voir où vont les chaussettes perdues ? Viens ! » Léon se glisse dans le tiroir… et glisse, glisse, glisse ! Wiiiii !',
      '「しーっ！ ぼく、ソッくん。 なくなった くつした の くに、みたい？ おいで！」 レオ が ひきだし に はいると… すーっ、すべって すべって… ひゃー！',
    ), [mini(40, 40, T('Viens ! Suis-moi !', 'おいで！ ついて きて！')),
      leon(60, 56, T('Wiiiii !', 'ひゃー！'), { anim: 'spin' }), S('🌀', 76, 30, 'le tourbillon', 'うずまき', { anim: 'spin', size: 1.3 })]),
    chapter(T('Le pays des chaussettes perdues', 'なくなった くつした の くに'), page('socks', T(
      'Pouf ! Léon atterrit sur un tas de chaussettes tout doux. Partout, des chaussettes ! Des grandes, des petites, des trouées, des rayées, des chaussettes de bébé !',
      'ぽふっ！ ふわふわ の くつした の やま に ちゃくち！ どこ も かしこ も くつした！ おおきい の、ちいさい の、あな あき、しましま、あかちゃん の くつした！',
    ), [leon(46, 52, T('Pouf ! Que c’est doux !', 'ぽふっ！ ふわふわ！'), { enter: 'top' }),
      sock(18, 30, 'la grande chaussette', 'おおきな くつした', { size: 1.4 }), sock(80, 30, 'la chaussette trouée', 'あな あき くつした', { says: T('J’ai un trou ! Hi hi !', 'あな が あいてる！ えへへ！') }),
      sock(24, 76, 'la chaussette de bébé', 'あかちゃん の くつした', { size: 0.6 }), mini(76, 72, T('Bienvenue !', 'ようこそ！'))])),
    page('socks', T(
      'Les chaussettes jouent partout. Elles font du toboggan, de la balançoire, elles dansent deux par deux… Une chaussette rouge danse avec une bleue : quel drôle de couple !',
      'くつした たち、あそんで いる よ。 すべりだい、ブランコ、ふたり ずつ ダンス… あか と あお の くつした が おどってる。 へんてこ な ペア！',
    ), [sock(30, 46, 'la chaussette rouge', 'あかい くつした', { hue: -35, says: T('Je danse ! La la la !', 'おどる よ！ ランラン！') }),
      sock(44, 46, 'la chaussette bleue', 'あおい くつした', { hue: 185, says: T('Moi aussi ! Tra la la !', 'ぼく も！ ランラン！'), flip: true }),
      S('🛝', 74, 62, 'le toboggan', 'すべりだい', { size: 1.4, says: T('Wiiii !', 'ひゃっほー！') }),
      leon(16, 74, T('Elles s’amusent bien !', 'たのしそう！'), { flip: true, size: 0.9 }), S('🎶', 62, 20, 'la musique', 'おんがく', { anim: 'spin' })]),
    page('socks', T(
      'Une vieille chaussette de grand-père, toute grise, explique : « Ici, c’est les vacances ! Quand on en a marre de sentir les pieds, Glouglou nous envoie ici. » Pouah, les pieds !',
      'おじいちゃん の ふるい はいいろ の くつした が いいます：「ここ、おやすみ の くに じゃ。 あし の におい に つかれたら、グルグル が ここ へ おくって くれる。」 くさーい！',
    ), [S('🧦', 50, 50, 'la vieille chaussette', 'ふるい くつした', { size: 1.6, says: T('Ah, les vacances ! Plus de pieds qui sentent !', 'ああ、おやすみ じゃ！ くさい あし、もう いや じゃ！'), anim: 'shake' }),
      S('🦶', 80, 70, 'le pied', 'あし', { says: T('Pouah ! Ça sent !', 'くさーい！'), anim: 'shake' }),
      leon(18, 64, T('Les chaussettes sont en vacances !', 'くつした も おやすみ なんだ！'), { flip: true }), S('🏖️', 80, 24, 'les vacances', 'おやすみ', { size: 0.9 })]),
    choice('socks', T(
      'La chaussette dinosaure de Léon est de l’autre côté de la rivière de mousse. Comment traverser ? Avec le bateau-basket ou sur le serpent-chaussette ? Choisis !',
      'レオ の きょうりゅう の くつした、あわ の かわ の むこう に いる よ。 どうやって わたる？ くつ の ボート？ くつした の へび？ えらんで！',
    ), [
      option('👟', T('le bateau-basket', 'くつ の ボート'), [
        page('sea', T(
          'Léon monte dans une énorme basket. Elle flotte ! Les chaussettes rament avec des petites cuillères. Plouf, plouf, plouf !',
          'レオ が おおきな くつ に のりこみます。 うかんだ！ くつした たち が スプーン で こぐ よ。 ちゃぷ、ちゃぷ、ちゃぷ！',
        ), [S('👟', 50, 50, 'le bateau-basket', 'くつ の ボート', { size: 2.2, anim: 'shake' }), leon(50, 30, T('Ça flotte !', 'うかんだ！')),
          S('🥄', 24, 56, 'la cuillère', 'スプーン', { says: T('Plouf, plouf !', 'ちゃぷ、ちゃぷ！'), anim: 'shake' }), mini(78, 60, T('Rame, rame !', 'こげ こげ！'))]),
        page('sea', T(
          'Oh ! Une grosse vague de mousse ! PFFFOUF ! Léon est tout couvert de bulles. Il ressemble à un bonhomme de neige !',
          'あっ！ あわ の おおなみ！ ぶわーっ！ レオ、あわ だらけ。 ゆきだるま みたい！',
        ), [leon(46, 50, T('Pfff ! Des bulles partout !', 'ぷはっ！ あわ だらけ！'), { anim: 'shake' }),
          S('🫧', 30, 30, 'la mousse', 'あわ', { anim: 'grow', size: 1.4 }), S('⛄', 74, 56, 'le bonhomme de neige', 'ゆきだるま', { says: T('C’est toi, Léon ?', 'レオ、きみ なの？') })]),
      ]),
      option('🐍', T('le serpent-chaussette', 'くつした の へび'), [
        page('socks', T(
          'Un très long serpent fait de cent chaussettes cousues ensemble se couche sur la rivière. Léon marche dessus. Ça chatouille ! Hi hi hi !',
          'くつした ひゃく こ で できた ながーい へび が、かわ に はし を つくります。 レオ が その うえ を あるく。 くすぐったい！ あはは！',
        ), [S('🐍', 50, 62, 'le serpent-chaussette', 'くつした の へび', { size: 2.4, says: T('Sssss ! Ça chatouille !', 'しゅるしゅる！ くすぐったい！') }),
          leon(40, 40, T('Hi hi ! Ça chatouille !', 'あはは！ くすぐったい！'), { anim: 'hop' }), mini(80, 34, T('Doucement !', 'そーっと ね！'))]),
        page('socks', T(
          'Au milieu, le serpent éternue : ATCHOUM ! Léon s’envole… et atterrit de l’autre côté. Pile sur les fesses. Pouf !',
          'まんなか で、へび が くしゃみ：はっくしょん！ レオ、ぴょーん と とんで… むこう に ちゃくち。 おしり から、ぽふっ！',
        ), [S('🐍', 30, 66, 'le serpent-chaussette', 'くつした の へび', { size: 1.8, says: T('ATCHOUM !', 'はっくしょん！'), anim: 'shake' }),
          leon(66, 40, T('Wiiii ! Pouf !', 'ひゃー！ ぽふっ！'), { anim: 'spin' }), S('💨', 46, 50, 'l’éternuement', 'くしゃみ', { anim: 'grow' })]),
      ]),
    ]),
    page('socks', T(
      'De l’autre côté, il y a un trône. Et sur le trône… la chaussette dinosaure de Léon, avec une couronne ! C’est la reine des chaussettes perdues !',
      'むこう に、おうさま の いす が あります。 そこ に すわって いる の… レオ の きょうりゅう の くつした！ かんむり を かぶってる！ くつした の くに の じょおう さま！',
    ), [S('🦖', 50, 50, 'la reine dinosaure', 'きょうりゅう の じょおう さま', { size: 1.8, says: T('Rrraaah ! Je suis la reine !', 'ガオー！ わたし、じょおう さま！'), anim: 'grow' }),
      S('👑', 50, 24, 'la couronne', 'かんむり', { anim: 'spin' }), leon(18, 66, T('Ma chaussette ! Reine ?!', 'ぼく の くつした！ じょおう さま？！'), { flip: true, anim: 'hop' })]),
    page('socks', T(
      '« Léon ! Tu m’as manqué ! » dit la chaussette dinosaure. « Mais ici, je m’amuse tellement… » Léon a une idée : « Rentre avec moi. Et chaque semaine, je te mets dans Glouglou pour revenir en vacances ! »',
      '「レオ！ あいたかった！」 と きょうりゅう の くつした。 「でも ここ、すごく たのしい の…」 レオ が いいました：「いっしょ に かえろう。 まいしゅう グルグル に いれて あげる から、また あそび に こられる よ！」',
    ), [S('🦖', 62, 52, 'la chaussette dinosaure', 'きょうりゅう の くつした', { size: 1.5, says: T('Chaque semaine ? D’accord !', 'まいしゅう？ いい よ！'), anim: 'hop' }),
      leon(28, 60, T('Rentre avec moi !', 'いっしょ に かえろう！'), { flip: true }), S('🤝', 46, 26, 'la promesse', 'やくそく', { anim: 'grow' })]),
    page('socks', T(
      'Toutes les chaussettes font une grande fête d’au revoir. Elles chantent : « Glou glou, gloup ! Glou glou, gloup ! » Tu chantes avec elles ?',
      'くつした たち が さよなら パーティー！ みんな で うたう：「グルグル、ごっくん！ グルグル、ごっくん！」 いっしょ に うたおう！',
    ), [sock(18, 36, 'la chaussette rouge', 'あかい くつした', { hue: -35, says: T('Glou glou, gloup !', 'グルグル、ごっくん！') }),
      sock(40, 24, 'la chaussette verte', 'みどり の くつした', { hue: 85, says: T('Glou glou, gloup !', 'グルグル、ごっくん！') }),
      sock(62, 34, 'la chaussette à pois', 'みずたま の くつした', { hue: 20, says: T('Au revoir, Léon !', 'さよなら、レオ！') }),
      mini(84, 26, T('À bientôt !', 'また ね！')), leon(40, 72, T('Au revoir, les chaussettes !', 'さよなら、くつした たち！'), { size: 0.9 }),
      S('🦖', 64, 70, 'la chaussette dinosaure', 'きょうりゅう の くつした', { anim: 'hop' })]),
    chapter(T('Le retour', 'おうち に かえろう'), page('socks', T(
      'Pour rentrer, les chaussettes font une grande échelle : une chaussette, deux chaussettes, trois chaussettes… cent chaussettes ! Léon grimpe, grimpe, grimpe.',
      'かえる ため に、くつした たち が ながい はしご を つくります。 くつした いっこ、にこ、さんこ… ひゃっこ！ レオ が のぼる、のぼる、のぼる。',
    ), [S('🪜', 50, 50, 'l’échelle de chaussettes', 'くつした の はしご', { size: 2.6, says: T('Une, deux, trois… cent !', 'いち、に、さん… ひゃく！') }),
      leon(50, 30, T('Je grimpe !', 'のぼる よ！'), { anim: 'hop' }), S('🦖', 74, 60, 'la chaussette dinosaure', 'きょうりゅう の くつした', { anim: 'hop' })])),
    page('bedroom', T(
      'Pop ! Léon sort de son tiroir. C’est le matin. Dans sa main, la chaussette dinosaure ! Dans le tiroir, elle retrouve sa jumelle. Gros câlin de chaussettes !',
      'ぽん！ レオ が ひきだし から でて きた。 もう あさ。 て に、きょうりゅう の くつした！ ひきだし の かたほう と、ぎゅーっ！',
    ), [leon(26, 60, T('Je suis rentré !', 'ただいま！'), { flip: true }),
      S('🦖', 56, 54, 'la chaussette dinosaure', 'きょうりゅう の くつした', { says: T('Ma jumelle ! Câlin !', 'かたほう！ ぎゅーっ！'), anim: 'hop' }),
      S('🦖', 70, 54, 'la jumelle', 'もう かたほう', { says: T('Te revoilà !', 'おかえり！'), anim: 'hop', flip: true }), S('☀️', 86, 16, 'le soleil', 'たいよう')]),
    page('home', T(
      'Léon court voir Papa et Maman. « J’ai visité le pays des chaussettes perdues ! » Papa rigole : « Tu as rêvé, mon grand ! »',
      'レオ が パパ と ママ の ところ へ。 「なくなった くつした の くに に いった よ！」 パパ、わらって：「ゆめ でも みた ん だろう！」',
    ), [leon(24, 60, T('C’est vrai ! Je te jure !', 'ほんとう だ よ！'), { flip: true, anim: 'hop' }),
      prop('👨', 60, 56, T('Papa', 'パパ'), { says: T('Tu as rêvé ! Ha ha !', 'ゆめ だよ！ あはは！'), size: 1.3 }),
      prop('👩', 80, 56, T('Maman', 'ママ'), { says: T('Quelle drôle d’histoire !', 'おもしろい おはなし ね！'), size: 1.3 }), S('☕', 44, 78, 'le café', 'コーヒー', { size: 0.7 })]),
    page('home', T(
      'Mais Léon met ses deux chaussettes dinosaure. Elles vont parfaitement ensemble. Il fait un clin d’œil à Glouglou. Glouglou fait : glou ! (C’est un secret.)',
      'でも レオ、きょうりゅう の くつした を ふたつ はきました。 ぴったり！ グルグル に ウインク。 グルグル：「グル！」 (ひみつ だよ。)',
    ), [leon(36, 56, T('Mes chaussettes dinosaure ! Rrraaah !', 'きょうりゅう の くつした！ ガオー！'), { anim: 'hop' }),
      S('🦖', 36, 82, 'les chaussettes dinosaure', 'きょうりゅう の くつした', { size: 0.8, anim: 'hop' }),
      S('😉', 60, 30, 'le clin d’œil', 'ウインク', { anim: 'grow' }), machine(80, 60, T('Glou ! Chut !', 'グル！ しーっ！'), { size: 1.6 })]),
    page('laundry', T(
      'Le soir, Papa met son linge dans Glouglou. Glou glou glou… Glou glou glou… GLOUP !',
      'よる、パパ が せんたくもの を グルグル に いれました。 グルグル… グルグル… ごっくん！',
    ), [machine(50, 56, T('Glou glou… GLOUP ! Miam !', 'グルグル… ごっくん！ おいしい！'), { size: 2.2 }), gloup(50, 22),
      prop('👨', 18, 60, T('Papa', 'パパ'), { says: T('Allez, au lavage !', 'さあ、せんたく！'), size: 1.3, flip: true }), washer(84, 76, T('Vide !', 'からっぽ！'))]),
    page('home', T(
      'Le matin, Papa cherche partout. « Où est mon slip à cœurs ? » Sous le lit ? Non. Dans le placard ? Non. Dans le frigo ? Non plus !',
      'あさ、パパ が あちこち さがします。 「ハート の パンツ、どこ？」 ベッド の した？ ない。 クローゼット？ ない。 れいぞうこ？ ない！',
    ), [prop('👨', 40, 58, T('Papa', 'パパ'), { says: T('Mon slip à cœurs ! Où es-tu ?', 'ハート の パンツ！ どこ？'), size: 1.4, anim: 'shake' }),
      S('🛏️', 16, 78, 'le lit', 'ベッド'), S('🧊', 78, 46, 'le frigo', 'れいぞうこ', { says: T('Pas de slip dans le frigo !', 'れいぞうこ に パンツ、ない よ！') }),
      leon(80, 74, T('Hi hi hi… Glouglou !', 'くすくす… グルグル だ！'), { flip: true, size: 0.9 })]),
    page('socks', T(
      'Et au pays des chaussettes perdues, il y a un nouveau… le slip à cœurs de Papa, avec des lunettes de soleil ! « Moi aussi, j’ai droit aux vacances ! » Bonnes vacances, le slip !',
      'そのころ、なくなった くつした の くに に、あたらしい おきゃくさん… パパ の ハート の パンツ！ サングラス を かけて：「パンツ だって おやすみ したい！」 いい おやすみ を、パンツ！',
    ), [S('🩲', 50, 50, 'le slip à cœurs', 'ハート の パンツ', { size: 1.8, says: T('Les vacances ! Youpi !', 'おやすみ だ！ やったー！'), anim: 'hop' }),
      S('🕶️', 50, 26, 'les lunettes de soleil', 'サングラス', { anim: 'spin' }),
      sock(20, 66, 'la chaussette', 'くつした', { says: T('Un slip ?! Ha ha ha !', 'パンツ？！ あはは！') }),
      S('🦖', 80, 66, 'la reine dinosaure', 'きょうりゅう の じょおう さま', { says: T('Bienvenue, le slip !', 'ようこそ、パンツ！'), anim: 'hop' })]),
  ],
  quiz: [
    ask(T('Qu’est-ce que Glouglou mange ?', 'グルグル が たべちゃう の、どれ？'),
      [W('🍕', 'des pizzas', 'ピザ'), W('🧦', 'des chaussettes', 'くつした'), W('🧸', 'des nounours', 'ぬいぐるみ')], 1),
    ask(T('Qui était la reine des chaussettes perdues ?', 'くつした の くに の じょおう さま、だれ？'),
      [W('🦖', 'la chaussette dinosaure', 'きょうりゅう の くつした'), W('🐱', 'le chat', 'ねこ'), W('👟', 'la basket', 'くつ')], 0),
    ask(T('Qu’est-ce que Papa a perdu à la fin ?', 'さいご に パパ が なくした の、どれ？'),
      [W('🎩', 'son chapeau', 'ぼうし'), W('👓', 'ses lunettes', 'めがね'), W('🩲', 'son slip', 'パンツ')], 2),
  ],
};
