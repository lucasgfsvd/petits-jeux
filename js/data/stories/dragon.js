// Big world, funny, in 3 chapters: a little dragon's hiccups make silly
// things pop out instead of fire; a big surprise cures him… then Lou catches them.
import { T, W, prop, page, ask, chapter, choice, option } from './kit.js';

const dragon = (x, y, says, extra = {}) => prop('🐲', x, y, T('Pistache', 'ピスタ'), { says, size: 1.6, anim: 'shake', ...extra });
const lou = (x, y, says, extra = {}) => prop('👧', x, y, T('Lou', 'ルー'), { says, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const hic = (x, y) => S('💨', x, y, 'le hoquet', 'しゃっくり', { says: T('HIC !', 'ヒック！'), anim: 'grow', size: 0.9 });
const turtle = (x, y, says, extra = {}) => prop('🐢', x, y, T('la vieille tortue', 'おばあさん カメ'), { says, size: 1.2, ...extra });

export default {
  id: 'dragon',
  cover: '🐲',
  title: T('Le hoquet de Pistache', 'ピスタ の しゃっくり'),
  pages: [
    chapter(T('Le premier hoquet', 'はじめて の しゃっくり'), page('castle', T(
      'Tout en haut de la montagne, dans un vieux château, vit Pistache, un petit dragon vert. Il a un gros problème : il ne sait pas encore cracher du feu.',
      'やま の うえ の おしろ に、みどり の ちいさな ドラゴン、ピスタ が すんで います。 でも こまった こと が… まだ ひ を ふけない の です。',
    ), [dragon(44, 60, T('Fff… Fff… Pas de feu !', 'ふーっ… ふーっ… ひ が でない！')),
      S('🏰', 80, 36, 'le château', 'おしろ', { size: 1.4 }), S('⛰️', 16, 28, 'la montagne', 'やま'),
      S('🔥', 66, 76, 'le feu', 'ひ', { size: 0.6, says: T('Un jour, Pistache crachera du feu !', 'いつか、ピスタ も ひ を ふく よ！') })])),
    page('castle', T(
      'À midi, Pistache mange une énorme assiette de spaghettis. Slurp ! Slurp ! Slurp ! Beaucoup trop vite !',
      'おひる に、ピスタ が スパゲッティ を おおもり で たべます。 ずるずる！ ずるずる！ はやすぎる よ！',
    ), [dragon(40, 58, T('Slurp ! Miam miam !', 'ずるずる！ おいしい！'), { anim: 'hop' }),
      S('🍝', 66, 70, 'les spaghettis', 'スパゲッティ', { size: 1.3, says: T('Slurp ! Slurp !', 'ずるずる！') }),
      S('🥤', 84, 56, 'le verre', 'コップ', { size: 0.8 }), S('🍴', 82, 82, 'la fourchette', 'フォーク', { size: 0.7, anim: 'spin' })]),
    page('castle', T(
      'Soudain… HIC ! Et pop ! De sa bouche sort… un canard en plastique ! Pouic pouic !',
      'とつぜん… ヒック！ ぽん！ くち から でて きた の… あひる の おもちゃ！ ピコピコ！',
    ), [dragon(36, 58, T('HIC ! Quoi ?!', 'ヒック！ えっ？！')), hic(56, 40),
      S('🦆', 70, 66, 'le canard en plastique', 'あひる の おもちゃ', { says: T('Pouic pouic !', 'ピコピコ！'), anim: 'hop', enter: 'left' })]),
    page('castle', T(
      'HIC ! Cette fois, c’est une trompette qui sort ! Taratata ! Pistache est tout étonné.',
      'ヒック！ こんど、ラッパ が でて きた！ パッパカパーン！ ピスタ、びっくり。',
    ), [dragon(34, 58, T('Encore ?!', 'また？！'), { anim: 'hop' }), hic(54, 38),
      S('🎺', 70, 56, 'la trompette', 'ラッパ', { says: T('Taratata !', 'パッパカパーン！'), anim: 'shake', enter: 'left' }),
      S('🦆', 86, 80, 'le canard en plastique', 'あひる の おもちゃ', { says: T('Pouic !', 'ピコ！'), size: 0.7 })]),
    page('castle', T(
      'HIC ! Plein de bulles de savon ! HIC ! Une banane ! « Mais qu’est-ce qui m’arrive ? » crie Pistache.',
      'ヒック！ シャボンだま が いっぱい！ ヒック！ バナナ！ 「ど、どうしよう？」 と ピスタ。',
    ), [dragon(30, 60, T('Qu’est-ce qui m’arrive ?', 'どうしよう？')),
      S('🫧', 56, 30, 'les bulles', 'シャボンだま', { anim: 'grow', says: T('Pop pop pop !', 'ぽん ぽん ぽん！') }),
      S('🫧', 74, 46, 'les bulles', 'シャボンだま', { anim: 'grow', size: 0.7 }),
      S('🍌', 72, 74, 'la banane', 'バナナ', { anim: 'spin', enter: 'left' }), hic(50, 54)]),
    page('castle', T(
      'Son amie Lou, la petite chevalière, arrive en courant, clic clac. « Pistache, tu as le hoquet ! Il faut l’arrêter ! »',
      'おともだち の ちいさな きし、ルー が はしって きました。 かちゃ かちゃ。 「ピスタ、しゃっくり だ！ とめなきゃ！」',
    ), [lou(66, 60, T('Tu as le hoquet !', 'しゃっくり だ ね！'), { flip: true, enter: 'right' }),
      dragon(30, 60, T('HIC ! Oui… HIC !', 'ヒック！ うん… ヒック！')),
      S('🛡️', 84, 70, 'le bouclier', 'たて', { size: 0.8 }), S('🗡️', 86, 40, 'l’épée en bois', 'き の けん', { size: 0.8, anim: 'spin' })]),
    page('castle', T(
      'HIC ! Une crêpe s’envole… et atterrit sur la tête de Lou. Flop ! « Bon, dit Lou. Il nous faut un remède. »',
      'ヒック！ クレープ が とんで… ルー の あたま に ぺたっ！ 「よし」 と ルー。 「なおす ほうほう を さがそう。」',
    ), [lou(60, 62, T('Une crêpe sur ma tête !', 'あたま に クレープ！'), { flip: true }),
      S('🥞', 60, 36, 'la crêpe', 'クレープ', { says: T('Flop !', 'ぺたっ！'), anim: 'spin' }),
      dragon(28, 60, T('Pardon ! HIC !', 'ごめん！ ヒック！'))]),
    chapter(T('Les remèdes', 'しゃっくり の なおしかた'), page('castle', T(
      'Premier remède : retenir son souffle. Pistache gonfle ses joues. Comptons avec lui : un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix !',
      'ひとつめ：いき を とめる。 ピスタ が ほっぺ を ぷくーっ。 いっしょ に かぞえよう：いち、に、さん、よん、ご、ろく、なな、はち、きゅう、じゅう！',
    ), [dragon(40, 58, T('Mmmmmh !', 'んんんー！'), { anim: 'grow' }),
      lou(72, 62, T('Un, deux, trois…', 'いち、に、さん…'), { flip: true }),
      S('🔟', 70, 26, 'dix', 'じゅう', { says: T('Dix !', 'じゅう！'), anim: 'spin' })])),
    page('snow', T(
      'Pistache devient tout rouge… tout violet… et… HIC ! Un bonhomme de neige ! Brrr, il fait froid !',
      'ピスタ の かお、まっか… むらさき… そして… ヒック！ ゆきだるま！ ぶるぶる、さむい！',
    ), [dragon(30, 60, T('Brrr ! HIC !', 'ぶるぶる！ ヒック！'), { anim: 'shake' }),
      S('⛄', 64, 58, 'le bonhomme de neige', 'ゆきだるま', { size: 1.5, says: T('Bonjour ! Il fait froid ici !', 'やあ！ さむい ね！'), enter: 'left' }),
      S('❄️', 84, 22, 'le flocon', 'ゆき', { anim: 'spin' }), lou(86, 70, T('Ça ne marche pas !', 'だめ だった！'), { flip: true, size: 0.8 })]),
    page('castle', T(
      'Deuxième remède : boire de l’eau la tête en bas. Glou glou glou… Patatras ! Pistache tombe. HIC ! Un parapluie s’ouvre !',
      'ふたつめ：さかさま で おみず を のむ。 ごくごく… どてーん！ ピスタ、ころんだ。 ヒック！ かさ が ぱっ と ひらいた！',
    ), [dragon(36, 62, T('Glou glou… Patatras !', 'ごくごく… どてーん！'), { anim: 'spin' }),
      S('💧', 56, 36, 'l’eau', 'おみず', { says: T('Glou glou glou !', 'ごくごく！'), anim: 'hop' }),
      S('☂️', 72, 52, 'le parapluie', 'かさ', { anim: 'grow', says: T('Pouf ! Un parapluie !', 'ぱっ！ かさ だ！') }),
      lou(86, 72, T('Encore raté !', 'また だめ！'), { flip: true, size: 0.8 })]),
    choice('castle', T(
      'Troisième remède ! Lou propose : des chatouilles avec une plume, ou aller voir la vieille tortue ? Choisis !',
      'みっつめ！ ルー が いいます：はね で くすぐる？ それとも おばあさん カメ に ききに いく？ えらんで！',
    ), [
      option('🪶', T('les chatouilles', 'くすぐる'), [
        page('castle', T(
          'Lou chatouille les pieds de Pistache avec une plume. Guili guili guili ! Pistache rit, rit, rit…',
          'ルー が はね で ピスタ の あし を こちょこちょ。 こちょこちょ こちょ！ ピスタ、わらって わらって…',
        ), [dragon(36, 58, T('Hi hi hi ! Arrête ! Ha ha !', 'あはは！ やめて！ くすぐったい！'), { anim: 'hop' }),
          S('🪶', 60, 70, 'la plume', 'はね', { says: T('Guili guili !', 'こちょこちょ！'), anim: 'shake' }),
          lou(80, 62, T('Guili guili guili !', 'こちょこちょ こちょ！'), { flip: true })]),
        page('castle', T(
          '… et HIC ! Un ballon de foot ! Il rebondit partout : boing, boing, boing ! Sur le mur, sur le plafond, sur le nez de Lou !',
          '… ヒック！ サッカーボール！ ぽーん、ぽーん、ぽーん！ かべ に、てんじょう に、ルー の はな に！',
        ), [S('⚽', 58, 30, 'le ballon de foot', 'サッカーボール', { says: T('Boing ! Boing ! Boing !', 'ぽーん！ ぽーん！'), anim: 'hop' }),
          lou(76, 64, T('Aïe, mon nez !', 'いたっ、はな が！'), { flip: true, anim: 'shake' }), dragon(30, 60, T('HIC ! Pardon !', 'ヒック！ ごめん！')), hic(46, 46)]),
      ]),
      option('🐢', T('la vieille tortue', 'おばあさん カメ'), [
        page('forest', T(
          'La vieille tortue réfléchit très, très, très lentement. « Hmmm… Mange… un… citron. »',
          'おばあさん カメ が、ゆっくり ゆっくり かんがえます。 「うーん… レモン… を… たべなさい。」',
        ), [turtle(60, 64, T('Hmmm… un… citron…', 'うーん… レモン… を…')),
          dragon(26, 60, T('Un citron ? HIC !', 'レモン？ ヒック！')), S('🍋', 80, 40, 'le citron', 'レモン', { anim: 'spin' })]),
        page('forest', T(
          'Pistache croque le citron. Beurk, que c’est acide ! Sa bouche fait une grimace… et HIC ! Un chapeau de clown !',
          'ピスタ が レモン を がぶっ。 すっぱーい！ へんな かお… ヒック！ ピエロ の ぼうし！',
        ), [dragon(36, 60, T('Beurk ! C’est acide !', 'すっぱーい！'), { anim: 'shake' }),
          S('🎩', 60, 32, 'le chapeau de clown', 'ピエロ の ぼうし', { says: T('Tadaaa !', 'じゃじゃーん！'), anim: 'spin' }),
          turtle(78, 66, T('Oh… Ça… ne… marche… pas.', 'あら… だめ… みたい… ね。'))]),
      ]),
    ]),
    page('castle', T(
      'Rien ne marche ! Pistache s’assoit, tout triste. HIC ! Une petite chaussette. « Je vais avoir le hoquet toute ma vie ! »',
      'ぜんぜん なおらない！ ピスタ、しょんぼり。 ヒック！ ちいさな くつした。 「ずっと しゃっくり の まま だ…」',
    ), [dragon(40, 62, T('Toute ma vie… HIC !', 'ずっと… ヒック！'), { anim: 'shake' }),
      S('🧦', 64, 74, 'la chaussette', 'くつした', { anim: 'spin' }), S('💧', 46, 34, 'la larme', 'なみだ', { size: 0.6 }),
      lou(80, 60, T('Ne t’inquiète pas, j’ai une idée !', 'だいじょうぶ、いい こと おもいついた！'), { flip: true })]),
    page('castle', T(
      'Lou chuchote : « Le meilleur remède, c’est une GRANDE surprise ! Attends-moi ici. » Et elle part au village en courant.',
      'ルー が こっそり：「いちばん きく の、おおきな びっくり！ ここ で まってて ね。」 そして むら へ はしって いきました。',
    ), [lou(70, 60, T('Chut ! C’est un secret !', 'しーっ！ ひみつ だよ！'), { enter: 'right' }),
      dragon(30, 62, T('Une surprise ? HIC !', 'びっくり？ ヒック！')), S('🤫', 56, 28, 'le secret', 'ひみつ', { anim: 'grow' })]),
    chapter(T('La grande surprise', 'おおきな びっくり'), page('castle', T(
      'Pistache attend. HIC. Où est Lou ? HIC. Tout est calme… trop calme… HIC.',
      'ピスタ が まって います。 ヒック。 ルー、まだ かな？ ヒック。 しーん… しずか すぎる… ヒック。',
    ), [dragon(44, 60, T('HIC… Lou ? Où es-tu ?', 'ヒック… ルー？ どこ？'), { anim: 'hop' }),
      S('🐭', 78, 80, 'la souris', 'ねずみ', { says: T('Hi hi… je ne dis rien !', 'うふふ… ないしょ！'), size: 0.6, enter: 'right' }),
      S('🕰️', 80, 30, 'l’horloge', 'とけい', { says: T('Tic tac, tic tac…', 'チクタク、チクタク…'), anim: 'shake' })])),
    page('dark', T(
      'Pistache entre dans la grande salle. Il fait tout noir. On n’entend rien. HIC… Il avance tout doucement, sur la pointe des pieds…',
      'ピスタ が ひろま に はいります。 まっくら。 なにも きこえない。 ヒック… そーっと、そーっと…',
    ), [dragon(30, 62, T('HIC… J’ai un peu peur…', 'ヒック… ちょっと こわい…')),
      S('👀', 70, 40, 'les yeux dans le noir', 'くらやみ の め', { says: T('Chut…', 'しーっ…'), anim: 'grow' }),
      S('👀', 86, 60, 'les yeux dans le noir', 'くらやみ の め', { says: T('Chut…', 'しーっ…'), size: 0.7 })]),
    page('party', T(
      'Tout à coup, la lumière s’allume ! Tout le village crie : « SURPRIIIISE ! »',
      'いきなり、でんき が ぱっ！ むら の みんな が：「サプラーイズ！」',
    ), [S('🎉', 20, 24, 'la fête', 'パーティー', { says: T('SURPRISE !', 'サプラーイズ！'), anim: 'spin' }),
      lou(40, 60, T('SURPRIIIISE !', 'サプラーイズ！'), { anim: 'hop' }),
      S('🧑‍🌾', 60, 60, 'le fermier', 'のうか の ひと', { says: T('Surprise !', 'サプライズ！'), anim: 'hop' }),
      S('👵', 78, 60, 'la grand-mère', 'おばあちゃん', { says: T('Surprise, mon petit !', 'サプライズ だよ！'), anim: 'hop' }),
      S('🎈', 88, 24, 'le ballon', 'ふうせん', { anim: 'hop' })]),
    page('party', T(
      'Pistache saute jusqu’au plafond ! Ses écailles se dressent ! Il retombe… boum… Il attend… il attend… Plus de hoquet !',
      'ピスタ、てんじょう まで ジャンプ！ うろこ が ぴーん！ ストン… まって… まって… しゃっくり、とまった！',
    ), [dragon(50, 36, T('Aaaah ! … Oh ! Plus de HIC !', 'わあっ！ … あれ？ ヒック が ない！'), { anim: 'hop', enter: 'bottom' }),
      lou(22, 66, T('Ça a marché !', 'なおった！'), { flip: true, anim: 'hop' }),
      S('✨', 76, 28, 'les étincelles', 'きらきら', { anim: 'spin' })]),
    page('party', T(
      '« Joyeux anniversaire, Pistache ! » Voici un énorme gâteau au chocolat avec des bougies. Mais… qui va allumer les bougies ?',
      '「おたんじょうび おめでとう、ピスタ！」 おおきな チョコレート ケーキ と ろうそく。 でも… だれ が ひ を つける の？',
    ), [S('🎂', 50, 62, 'le gâteau', 'ケーキ', { size: 1.8, says: T('Miam, du chocolat !', 'チョコレート、おいしそう！'), anim: 'grow' }),
      dragon(22, 58, T('C’est mon anniversaire ?!', 'ぼく の おたんじょうび？！'), { flip: true }),
      S('🕯️', 50, 36, 'la bougie', 'ろうそく', { says: T('Qui va m’allumer ?', 'だれ が つけて くれる？'), size: 0.8 }),
      lou(80, 60, T('À toi, Pistache !', 'ピスタ、やって みて！'), { flip: true })]),
    page('party', T(
      'Pistache prend une grande respiration. Il souffle tout doucement… Fffff… et une petite flamme sort ! Sa toute première flamme !',
      'ピスタ が いき を すって… そーっと ふーっ… ちいさな ひ が でた！ はじめて の ほのお！',
    ), [dragon(28, 56, T('Fffff… Du feu ! Mon premier feu !', 'ふーっ… ひ だ！ はじめて の ひ！'), { anim: 'grow' }),
      S('🔥', 50, 40, 'la flamme', 'ほのお', { anim: 'grow', says: T('Fffff !', 'ぼっ！') }),
      S('🎂', 66, 62, 'le gâteau', 'ケーキ', { size: 1.6 }), S('🕯️', 66, 36, 'la bougie allumée', 'ろうそく', { size: 0.8, anim: 'shake' })]),
    page('party', T(
      'Tout le monde chante joyeux anniversaire. Pistache est le plus heureux des dragons. Il partage le gâteau avec tout le village.',
      'みんな で ハッピーバースデー を うたいます。 ピスタ、せかいいち しあわせ な ドラゴン。 ケーキ を みんな で わけっこ。',
    ), [dragon(30, 56, T('Merci, tout le monde !', 'みんな、ありがとう！'), { anim: 'hop' }),
      S('🎵', 54, 24, 'la chanson', 'うた', { says: T('Joyeux anniversaire !', 'ハッピーバースデー！'), anim: 'spin' }),
      S('🍰', 66, 68, 'la part de gâteau', 'ケーキ', { anim: 'hop' }), lou(84, 60, T('Miam !', 'おいしい！'), { flip: true })]),
    page('party', T(
      'Lou mange sa part de gâteau. Miam, miam, miam ! Beaucoup trop vite… Et soudain…',
      'ルー が ケーキ を ぱくぱく。 もぐもぐ もぐ！ はやすぎる よ… そして とつぜん…',
    ), [lou(50, 60, T('Miam miam miam !', 'もぐもぐ もぐ！'), { anim: 'hop' }),
      S('🍰', 70, 70, 'la part de gâteau', 'ケーキ', { anim: 'shake' }),
      dragon(22, 60, T('Lou ! Pas si vite !', 'ルー！ ゆっくり たべて！'), { flip: true })]),
    page('party', T(
      'HIC ! De la bouche de Lou sort… un canard en plastique ! Pouic pouic ! Oh non ! Ça recommence !',
      'ヒック！ ルー の くち から… あひる の おもちゃ！ ピコピコ！ あーあ！ また はじまった！',
    ), [lou(40, 60, T('HIC ! Oh non !', 'ヒック！ えーっ！'), { anim: 'shake' }), hic(56, 42),
      S('🦆', 70, 66, 'le canard en plastique', 'あひる の おもちゃ', { says: T('Pouic pouic ! Coucou !', 'ピコピコ！ また きた よ！'), anim: 'hop', enter: 'left' }),
      dragon(84, 54, T('Ha ha ha ! À ton tour !', 'あはは！ こんど ルー の ばん！'), { flip: true, size: 1.3 })]),
  ],
  quiz: [
    ask(T('Qu’est-ce qui est sorti au premier hoquet ?', 'はじめて の しゃっくり で でた の、どれ？'),
      [W('🦆', 'un canard en plastique', 'あひる の おもちゃ'), W('🚂', 'un train', 'きしゃ'), W('🍕', 'une pizza', 'ピザ')], 0),
    ask(T('Qu’est-ce qui a arrêté le hoquet de Pistache ?', 'ピスタ の しゃっくり を とめた の、どれ？'),
      [W('💧', 'l’eau', 'おみず'), W('🎉', 'la grande surprise', 'おおきな びっくり'), W('⛄', 'le bonhomme de neige', 'ゆきだるま')], 1),
    ask(T('Qui a le hoquet à la fin ?', 'さいご に しゃっくり が でた の、だれ？'),
      [W('🐲', 'Pistache', 'ピスタ'), W('🐢', 'la tortue', 'カメ'), W('👧', 'Lou', 'ルー')], 2),
  ],
};
