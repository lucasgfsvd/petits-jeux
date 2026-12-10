// Big world: a jar washes up with a treasure map. Count five steps, cross
// the river (bridge or turtle, the child picks), dig under the cross… the
// treasure is chocolate coins and a note: a treasure is better shared.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const kid = (x, y, says, extra = {}) => prop('🧒', x, y, T('le petit pirate', 'ちいさな かいぞく'), { says, ...extra });
const parrot = (x, y, says, extra = {}) => prop('🦜', x, y, T('le perroquet', 'オウム'), { says, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const foot = (x, y, fr, ja) => S('👣', x, y, 'le pas', 'あしあと', { says: T(fr, ja), anim: 'hop' });
const coin = (x, y, fr, ja) => S('🪙', x, y, 'la pièce en chocolat', 'チョコ の きんか', { says: T(fr, ja), anim: 'spin' });
const turtle = (x, y, says, extra = {}) => prop('🐢', x, y, T('la grande tortue', 'おおきな カメ'), { says, size: 1.4, ...extra });
const crab = (x, y, says, extra = {}) => prop('🦀', x, y, T('le crabe', 'カニ'), { says, anim: 'shake', ...extra });
const across = T('Ouf, on est de l’autre côté !', 'ふう、わたれた！');

export default {
  id: 'treasure',
  cover: '🗺️',
  title: T('La carte au trésor', 'たから の ちず'),
  pages: [
    page('beach', T(
      'Sur la plage, un pot en verre arrive avec les vagues. Dedans, il y a… une carte au trésor !',
      'すなはま に、なみ に のって ビン が ながれて きた。 なか に… たから の ちず！',
    ), [S('🫙', 54, 74, 'le pot en verre', 'ビン', { anim: 'shake', says: T('Ploc ! Ouvre-moi !', 'ぷかぷか！ あけて！') }),
      S('🗺️', 54, 40, 'la carte au trésor', 'たから の ちず', { size: 1.4, anim: 'grow' }),
      kid(22, 66, T('Un trésor !', 'たから だ！'), { anim: 'hop' }),
      parrot(84, 40, T('Un trésor ! Un trésor !', 'たから！ たから！'), { anim: 'hop', flip: true })]),
    page('beach', T(
      'Le petit pirate lit la carte avec son perroquet : « Départ au grand palmier. Puis cinq pas vers la mer. »',
      'ちいさな かいぞく と オウム が ちず を みる：「おおきな ヤシ の き から スタート。 うみ の ほう へ、いつつ あるく。」',
    ), [S('🌴', 24, 46, 'le grand palmier', 'ヤシ の き', { size: 2 }),
      kid(48, 66, T('Cinq pas vers la mer !', 'うみ の ほう へ いつつ！')),
      parrot(64, 40, T('Cinq pas ! Cinq pas !', 'いつつ！ いつつ！'), { anim: 'hop', flip: true }),
      S('🗺️', 82, 70, 'la carte', 'ちず', { anim: 'shake' })]),
    page('beach', T(
      'Comptons les pas avec lui : un, deux, trois, quatre, cinq !',
      'いっしょ に かぞえよう：いち、に、さん、よん、ご！',
    ), [foot(12, 78, 'Un !', 'いち！'), foot(30, 74, 'Deux !', 'に！'), foot(48, 78, 'Trois !', 'さん！'),
      foot(66, 74, 'Quatre !', 'よん！'), foot(84, 78, 'Cinq !', 'ご！'),
      kid(48, 52, T('Un, deux, trois, quatre, cinq !', 'いち、に、さん、よん、ご！'), { anim: 'hop' })]),
    page('beach', T(
      'Au bout des cinq pas, il y a… un crabe ! « La carte dit : traverse la rivière ! » dit le crabe.',
      'いつつ あるいたら… カニ が いた！ 「ちず に かいて ある よ：かわ を わたって！」 と カニ。',
    ), [crab(60, 72, T('Traverse la rivière !', 'かわ を わたって！'), { size: 1.2 }),
      kid(28, 64, T('Bonjour, crabe !', 'やあ、カニ さん！')), parrot(80, 34, T('La rivière ! La rivière !', 'かわ！ かわ！'), { flip: true })]),
    choice('forest', T(
      'Comment traverser la rivière ? Sur le vieux pont qui grince, ou sur le dos de la grande tortue ? Choisis !',
      'かわ を どう やって わたる？ ギシギシ の ふるい はし？ それとも おおきな カメ の せなか？ えらんで！',
    ), [
      option('🌉', T('le vieux pont', 'ふるい はし'), [
        page('forest', T(
          'Le pont fait crrr, crrr ! Le petit pirate marche tout doucement, sur la pointe des pieds… Ouf, il est de l’autre côté !',
          'はし が ギシギシ、ギシギシ！ そーっと、そーっと あるいて… ふう、わたれた！',
        ), [S('🌉', 50, 54, 'le vieux pont', 'ふるい はし', { size: 2.2, says: T('Crrr… crrr…', 'ギシギシ…'), anim: 'shake' }),
          kid(30, 40, across, { anim: 'hop' }), parrot(78, 26, T('Doucement ! Doucement !', 'そーっと！ そーっと！'), { flip: true })]),
      ]),
      option('🐢', T('la grande tortue', 'おおきな カメ'), [
        page('pond', T(
          'La grande tortue nage lentement, le petit pirate assis sur son dos. Un poisson saute : coucou ! Ouf, il est de l’autre côté !',
          'おおきな カメ が ゆっくり およぐ。 ちいさな かいぞく、せなか の うえ。 さかな が ぴょん：やあ！ ふう、わたれた！',
        ), [turtle(46, 72, T('Accroche-toi bien !', 'しっかり つかまって！')),
          kid(46, 50, across, { anim: 'hop' }),
          prop('🐟', 78, 74, T('le poisson', 'さかな'), { says: T('Coucou !', 'やあ！'), anim: 'hop', flip: true })]),
      ]),
    ]),
    page('forest', T(
      'Sur la carte, il y a une croix rouge. La voilà, par terre ! Creuse, creuse, creuse !',
      'ちず に あかい バツ じるし。 ここ だ！ ほって、ほって、ほって！',
    ), [S('❌', 50, 72, 'la croix rouge', 'バツ じるし', { size: 1.4, anim: 'grow', says: T('Creuse ici !', 'ここ を ほって！') }),
      kid(24, 60, T('Je creuse !', 'ほる よ！'), { anim: 'shake' }), parrot(78, 34, T('Creuse ! Creuse !', 'ほって！ ほって！'), { flip: true }),
      S('🌴', 86, 62, 'le palmier', 'ヤシ の き', { size: 1.2 })]),
    page('forest', T(
      'Toc ! Un coffre ! Il est lourd. Le petit pirate tire, tire, tire… Crrriii… il s’ouvre !',
      'ごつん！ たからばこ！ おもい なあ。 ひっぱって、ひっぱって… ぱかっ！',
    ), [S('🧰', 54, 66, 'le coffre', 'たからばこ', { size: 1.8, anim: 'shake', says: T('Crrriii !', 'ぱかっ！') }),
      kid(24, 62, T('Ho hisse !', 'よいしょ！'), { anim: 'hop' }), parrot(80, 34, T('Ouvre ! Ouvre !', 'あけて！ あけて！'), { flip: true })]),
    page('forest', T(
      'Dans le coffre, des pièces d’or… en chocolat ! Et un petit mot : « Un trésor, c’est meilleur quand on le partage. »',
      'たからばこ の なか に、きんか… チョコレート の！ それと おてがみ：「たから、みんな で わける と もっと おいしい。」',
    ), [S('🪙', 46, 40, 'les pièces en chocolat', 'チョコ の きんか', { size: 1.4, anim: 'spin', says: T('Du chocolat !', 'チョコレート だ！') }),
      S('✉️', 74, 40, 'le petit mot', 'おてがみ', { says: T('C’est meilleur quand on le partage.', 'みんな で わける と もっと おいしい。'), anim: 'grow' }),
      S('🧰', 50, 72, 'le coffre', 'たからばこ', { size: 1.4 }), kid(18, 64, T('Partager ? D’accord !', 'わけっこ？ いい よ！'), { anim: 'hop' })]),
    page('beach', T(
      'Il partage le trésor : une pièce pour le perroquet, une pour le crabe, une pour la tortue, une pour lui. Compte les pièces !',
      'たから を わけっこ：オウム に ひとつ、カニ に ひとつ、カメ に ひとつ、じぶん に ひとつ。 きんか を かぞえて！',
    ), [coin(14, 30, 'Une !', 'いち！'), coin(38, 30, 'Deux !', 'に！'), coin(62, 30, 'Trois !', 'さん！'), coin(86, 30, 'Quatre !', 'よん！'),
      parrot(14, 72, T('Merci !', 'ありがとう！')), crab(38, 76, T('Merci !', 'ありがとう！')),
      turtle(62, 72, T('Merci !', 'ありがとう！'), { size: 1.1 }), kid(86, 70, T('Quatre pièces !', 'よっつ！'), { flip: true })]),
    page('beach', T(
      'Miam ! Tout le monde mange son chocolat devant le coucher du soleil. Et le perroquet crie : « Encore une carte ! Encore ! »',
      'もぐもぐ！ ゆうひ を みながら、みんな で チョコレート。 オウム が さけぶ：「また ちず！ もっと！」',
    ), [S('🌅', 50, 26, 'le coucher du soleil', 'ゆうひ', { size: 1.6 }),
      parrot(76, 58, T('Encore une carte ! Encore !', 'また ちず！ もっと！'), { anim: 'hop', flip: true }),
      kid(30, 66, T('Miam ! Quel bon trésor !', 'おいしい たから！'), { anim: 'hop' }),
      crab(54, 80, T('Miam !', 'おいしい！'))]),
  ],
  quiz: [
    ask(T('Où était la carte au trésor ?', 'たから の ちず、どこ に あった？'),
      [W('🧦', 'dans une chaussette', 'くつした'), W('🫙', 'dans un pot en verre', 'ビン'), W('🍞', 'dans le pain', 'パン')], 1),
    ask(T('Combien de pas vers la mer ?', 'うみ の ほう へ なんぽ？'),
      [W('🔟', 'dix', 'じゅう'), W('3️⃣', 'trois', 'さん'), W('5️⃣', 'cinq', 'ご')], 2),
    ask(T('Qu’y avait-il dans le coffre ?', 'たからばこ に なに が あった？'),
      [W('🪙', 'des pièces en chocolat', 'チョコ の きんか'), W('🧸', 'un nounours', 'ぬいぐるみ'), W('🍌', 'une banane', 'バナナ')], 0),
  ],
};
