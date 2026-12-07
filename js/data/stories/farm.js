// Little world, funny: one morning every farm animal makes the wrong sound.
// The child corrects them ("Le chien dit… miaou ?! Non !"); a parrot did it.
import { T, W, prop, page, ask } from './kit.js';

const zoe = (x, y, says, extra = {}) => prop('👧', x, y, T('Zoé', 'ゾエ'), { says, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
// An animal: touching it makes its sound (the wrong one while things are mixed up).
const A = (e, x, y, fr, ja, sfr, sja, extra = {}) => prop(e, x, y, T(fr, ja), { says: T(sfr, sja), anim: 'hop', ...extra });
const parrot = (x, y, sfr, sja, extra = {}) => A('🦜', x, y, 'le perroquet', 'オウム', sfr, sja, { anim: 'shake', ...extra });

export default {
  id: 'farm',
  cover: '🐷',
  title: T('Le cochon fait coin-coin ?!', 'ぶた が ガーガー？！'),
  pages: [
    page('farm', T(
      'Voici la ferme de Zoé. Il y a un coq, un chien, un chat, une vache, un cochon, un mouton et un canard.',
      'ゾエ の ぼくじょう です。 にわとり、いぬ、ねこ、うし、ぶた、ひつじ、あひる が いる よ。',
    ), [zoe(14, 62, T('Bonjour, les animaux !', 'おはよう、みんな！'), { flip: true }),
      S('🐓', 34, 50, 'le coq', 'にわとり'), S('🐶', 52, 66, 'le chien', 'いぬ'), S('🐱', 70, 70, 'le chat', 'ねこ', { size: 0.8 }),
      S('🐄', 82, 46, 'la vache', 'うし', { size: 1.2 }), S('🐷', 36, 84, 'le cochon', 'ぶた', { size: 0.9 }),
      S('🐑', 62, 40, 'le mouton', 'ひつじ', { size: 0.9 }), S('🦆', 90, 84, 'le canard', 'あひる', { size: 0.8 })]),
    page('dawn', T(
      'Le matin, le coq monte sur la barrière. Il ouvre son bec et il dit… MEUH ! Meuh ?! Non ! Le coq dit cocorico !',
      'あさ です。 にわとり が さく に のって、くち を あけて… モー！ モー？！ ちがう ちがう！ にわとり の こえ、コケコッコー！',
    ), [A('🐓', 50, 46, 'le coq', 'にわとり', 'Meuuuh !', 'モー！', { size: 1.5 }),
      S('🌅', 80, 22, 'le lever du soleil', 'あさひ', { anim: 'grow' }), S('🪵', 50, 66, 'la barrière', 'さく', { size: 1.4 }),
      S('🐔', 18, 74, 'la poule', 'めんどり', { says: T('Le coq fait meuh ?!', 'にわとり が モー？！'), anim: 'shake' })]),
    page('bedroom', T(
      'Zoé saute de son lit. « Quoi ? Le coq fait meuh ? Ce n’est pas possible ! »',
      'ゾエ が ベッド から ぴょん！ 「えっ？ にわとり が モー？ へん だ よ！」',
    ), [zoe(40, 58, T('Le coq fait meuh ?! Ha ha !', 'にわとり が モー？！ あはは！'), { anim: 'hop' }),
      S('🛏️', 74, 74, 'le lit', 'ベッド', { size: 1.4 }), S('🧸', 84, 52, 'le nounours', 'ぬいぐるみ', { size: 0.8, anim: 'spin' }),
      S('🪟', 18, 26, 'la fenêtre', 'まど'), S('🩴', 22, 84, 'les chaussons', 'スリッパ', { size: 0.7, anim: 'shake' })]),
    page('farm', T(
      'Le chien remue la queue et il dit… Miaou ! Miaou ?! Non ! Le chien dit ouaf ouaf !',
      'いぬ が しっぽ を ふって… ニャー！ ニャー？！ ちがう ちがう！ いぬ の こえ、ワンワン！',
    ), [A('🐶', 50, 58, 'le chien', 'いぬ', 'Miaou ! Miaou !', 'ニャー！ ニャー！', { size: 1.6 }),
      zoe(16, 62, T('Non ! Le chien dit ouaf ouaf !', 'ちがう よ！ いぬ、ワンワン！'), { flip: true }),
      S('🦴', 80, 80, 'l’os', 'ほね', { anim: 'spin' }), S('🏠', 84, 40, 'la niche', 'いぬごや', { size: 1.1 })]),
    page('farm', T(
      'Le chat s’étire, il bâille et il dit… Bêêê ! Bêêê ?! Non ! Le chat dit miaou !',
      'ねこ が のびーっ と して… メェー！ メェー？！ ちがう ちがう！ ねこ の こえ、ニャー！',
    ), [A('🐱', 50, 60, 'le chat', 'ねこ', 'Bêêê ! Bêêê !', 'メェー！ メェー！', { size: 1.5 }),
      zoe(16, 62, T('Non ! Le chat dit miaou !', 'ちがう よ！ ねこ、ニャー！'), { flip: true }),
      S('🧶', 80, 78, 'la pelote de laine', 'けいと', { anim: 'spin' }), S('🥛', 78, 46, 'le lait', 'ミルク', { size: 0.8 })]),
    page('farm', T(
      'La vache mâche son herbe et elle dit… Groin groin ! Groin groin ?! Non ! La vache dit meuh !',
      'うし が くさ を もぐもぐ… ブーブー！ ブーブー？！ ちがう ちがう！ うし の こえ、モー！',
    ), [A('🐄', 54, 54, 'la vache', 'うし', 'Groin groin ! Groin !', 'ブーブー！ ブーブー！', { size: 1.8 }),
      zoe(16, 64, T('Non ! La vache dit meuh !', 'ちがう よ！ うし、モー！'), { flip: true }),
      S('🌾', 84, 74, 'l’herbe', 'くさ', { anim: 'shake' }), S('🪣', 86, 40, 'le seau', 'バケツ', { size: 0.8 })]),
    page('farm', T(
      'Le cochon saute dans la boue, splash ! Et il dit… Coin coin ! Coin coin ?! Non ! Le cochon dit groin groin !',
      'ぶた が どろんこ に ばしゃーん！ そして… ガーガー！ ガーガー？！ ちがう ちがう！ ぶた の こえ、ブーブー！',
    ), [A('🐷', 52, 66, 'le cochon', 'ぶた', 'Coin coin ! Coin coin !', 'ガーガー！ ガーガー！', { size: 1.6, anim: 'shake' }),
      zoe(16, 60, T('Non ! Le cochon dit groin groin !', 'ちがう よ！ ぶた、ブーブー！'), { flip: true }),
      S('💦', 74, 52, 'la boue qui gicle', 'どろ', { says: T('Splash !', 'ばしゃーん！'), anim: 'grow' }),
      S('🍎', 86, 80, 'la pomme', 'りんご', { size: 0.7, anim: 'spin' })]),
    page('farm', T(
      'Le mouton tout frisé dit… Ouaf ouaf ! Ouaf ouaf ?! Non ! Le mouton dit bêêê !',
      'もこもこ の ひつじ が… ワンワン！ ワンワン？！ ちがう ちがう！ ひつじ の こえ、メェー！',
    ), [A('🐑', 52, 58, 'le mouton', 'ひつじ', 'Ouaf ouaf ! Grrr… ouaf !', 'ワンワン！ ワン！', { size: 1.6 }),
      zoe(16, 62, T('Non ! Le mouton dit bêêê !', 'ちがう よ！ ひつじ、メェー！'), { flip: true }),
      S('☁️', 80, 20, 'le nuage', 'くも', { says: T('Le nuage ressemble au mouton !', 'くも、ひつじ みたい！') }),
      S('🌼', 84, 80, 'la fleur', 'はな', { anim: 'spin' })]),
    page('farm', T(
      'Le canard nage dans la mare et il dit… Cocorico ! Cocorico ?! Non ! Le canard dit coin coin !',
      'あひる が いけ を すいすい… コケコッコー！ コケコッコー？！ ちがう ちがう！ あひる の こえ、ガーガー！',
    ), [A('🦆', 52, 64, 'le canard', 'あひる', 'Cocorico !', 'コケコッコー！', { size: 1.5 }),
      zoe(16, 60, T('Non ! Le canard dit coin coin !', 'ちがう よ！ あひる、ガーガー！'), { flip: true }),
      S('💧', 70, 80, 'la mare', 'いけ', { says: T('Plouf !', 'ぽちゃん！'), anim: 'grow' }),
      S('🐸', 86, 72, 'la grenouille', 'かえる', { says: T('Croâ ! Moi, je dis le bon cri !', 'ケロケロ！ ぼく、ちゃんと いえる よ！') })]),
    page('farm', T(
      'Zoé se gratte la tête. « Tout est mélangé ! Qui a fait ça ? » Tout à coup, une voix crie : « Cocorico-meuh-miaou ! »',
      'ゾエ が くび を かしげます。 「ぜんぶ ごちゃごちゃ！ だれ の しわざ？」 すると、こえ が… 「コケコッコー・モー・ニャー！」',
    ), [zoe(30, 60, T('Qui a fait ça ?', 'だれ が やった の？'), { anim: 'shake' }),
      S('❓', 56, 30, 'la question', 'はてな', { says: T('Qui ? Qui ? Qui ?', 'だれ？ だれ？ だれ？'), anim: 'spin' }),
      S('🌳', 82, 48, 'l’arbre', 'き', { size: 2, says: T('Cocorico-meuh-miaou !', 'コケコッコー・モー・ニャー！'), anim: 'shake' })]),
    page('farm', T(
      'Zoé regarde derrière la botte de foin. Il y a… la poule ! Elle dit… cot cot codet ! Ouf, la poule dit le bon cri.',
      'ゾエ が わら の うしろ を みると… めんどり！ コッコッコッ！ よかった、めんどり ちゃんと いえた ね。',
    ), [zoe(22, 62, T('Ouf ! Bravo, la poule !', 'よかった！ えらい ね、めんどり！'), { flip: true }),
      A('🐔', 56, 60, 'la poule', 'めんどり', 'Cot cot codet !', 'コッコッコッ！', { size: 1.3 }),
      S('🌾', 78, 58, 'le foin', 'わら', { size: 1.6, anim: 'shake' }), S('🥚', 64, 82, 'l’œuf', 'たまご', { size: 0.7, anim: 'spin' })]),
    page('meadow', T(
      'Zoé lève la tête. Dans l’arbre, il y a un drôle d’oiseau, vert, rouge et jaune. C’est un perroquet !',
      'ゾエ が うえ を みると… き の うえ に、みどり と あか と きいろ の とり！ オウム だ！',
    ), [parrot(56, 22, 'Coin-ouaf-groin !', 'ガーガー・ワン・ブー！', { size: 1.4 }),
      S('🌳', 56, 46, 'l’arbre', 'き', { size: 3 }),
      zoe(18, 70, T('Un perroquet !', 'オウム だ！'), { flip: true, anim: 'hop' }), S('🍌', 86, 76, 'la banane', 'バナナ', { size: 0.7 })]),
    page('meadow', T(
      'Le perroquet est arrivé cette nuit. Il a écouté tous les animaux… et il a tout répété, mais tout mélangé ! Alors tout le monde s’est trompé.',
      'オウム、ゆうべ きた ばかり。 みんな の こえ を まねした けど、ぜんぶ ごちゃまぜ！ だから みんな まちがえちゃった。',
    ), [parrot(50, 40, 'Meuh-cocorico ! Bêêê-miaou !', 'モー・コケコッコー！ メェー・ニャー！', { size: 1.6 }),
      zoe(18, 66, T('Ah, c’est toi !', 'あっ、きみ だった の！'), { flip: true }),
      S('🎶', 78, 22, 'la musique', 'おんがく', { says: T('Cocorico-ouaf-coin !', 'コケコッコー・ワン・ガー！'), anim: 'spin' })]),
    page('meadow', T(
      'Zoé sourit. « Je vais t’aider ! On fait l’école des cris. Je montre un animal, tu dis son cri. Prêt ? »',
      'ゾエ が にっこり。 「てつだって あげる！ こえ の がっこう だよ。 どうぶつ を みせる から、こえ を いって ね。 いい？」',
    ), [zoe(26, 60, T('L’école des cris commence !', 'こえ の がっこう、はじめ！'), { flip: true }),
      parrot(64, 52, 'Prêt ! Prêt !', 'いい よ！ いい よ！', { size: 1.4 }),
      S('🔔', 84, 22, 'la cloche', 'かね', { says: T('Ding ding !', 'カランカラン！'), anim: 'shake' }), S('✏️', 86, 80, 'le crayon', 'えんぴつ', { size: 0.7 })]),
    page('meadow', T(
      'Le chien ? « Ouaf ouaf ! » Le chat ? « Miaou ! » La vache ? « Meuh ! » Bravo, perroquet !',
      'いぬ の こえ？ 「ワンワン！」 ねこ？ 「ニャー！」 うし？ 「モー！」 じょうず、オウム！',
    ), [A('🐶', 22, 60, 'le chien', 'いぬ', 'Ouaf ouaf !', 'ワンワン！'), A('🐱', 46, 66, 'le chat', 'ねこ', 'Miaou !', 'ニャー！'),
      A('🐄', 72, 56, 'la vache', 'うし', 'Meuh !', 'モー！', { size: 1.3 }),
      parrot(84, 24, 'Ouaf ! Miaou ! Meuh !', 'ワン！ ニャー！ モー！')]),
    page('meadow', T(
      'Le cochon ? « Groin groin ! » Le mouton ? « Bêêê ! » Le canard ? « Coin coin ! » Super, perroquet !',
      'ぶた？ 「ブーブー！」 ひつじ？ 「メェー！」 あひる？ 「ガーガー！」 すごい、オウム！',
    ), [A('🐷', 22, 64, 'le cochon', 'ぶた', 'Groin groin !', 'ブーブー！'), A('🐑', 48, 58, 'le mouton', 'ひつじ', 'Bêêê !', 'メェー！'),
      A('🦆', 72, 66, 'le canard', 'あひる', 'Coin coin !', 'ガーガー！'),
      parrot(84, 24, 'Groin ! Bêêê ! Coin !', 'ブー！ メェー！ ガー！')]),
    page('dawn', T(
      'Et le coq ? Le perroquet prend une grande respiration… COCORICOOO ! Bravo !',
      'さいご に、にわとり！ オウム が いき を すって… コケコッコー！ やった！',
    ), [parrot(40, 36, 'COCORICOOO !', 'コケコッコー！', { size: 1.6, anim: 'grow' }),
      A('🐓', 66, 56, 'le coq', 'にわとり', 'Cocorico ! C’est mon cri !', 'コケコッコー！ ぼく の こえ だ よ！', { size: 1.3 }),
      zoe(16, 66, T('Bravo, perroquet !', 'じょうず、オウム！'), { flip: true, anim: 'hop' })]),
    page('farm', T(
      'Tous les animaux chantent ensemble : cocorico, ouaf, miaou, meuh, groin, bêêê, coin ! Quel concert !',
      'みんな で いっしょ に うたおう！ コケコッコー、ワン、ニャー、モー、ブー、メェー、ガー！ たのしい コンサート！',
    ), [A('🐓', 12, 44, 'le coq', 'にわとり', 'Cocorico !', 'コケコッコー！'), A('🐶', 28, 70, 'le chien', 'いぬ', 'Ouaf !', 'ワン！'),
      A('🐱', 44, 50, 'le chat', 'ねこ', 'Miaou !', 'ニャー！'), A('🐄', 60, 70, 'la vache', 'うし', 'Meuh !', 'モー！'),
      A('🐷', 76, 48, 'le cochon', 'ぶた', 'Groin !', 'ブー！'), A('🐑', 90, 72, 'le mouton', 'ひつじ', 'Bêêê !', 'メェー！'),
      parrot(56, 18, 'Tous ensemble !', 'みんな いっしょ！'), S('🎵', 84, 18, 'la note', 'おんぷ', { anim: 'spin' })]),
    page('night', T(
      'Le soir, tout est calme. Zoé va se coucher. « Bonne nuit, Papa ! »',
      'よる に なりました。 しーん。 ゾエ も おやすみ の じかん。 「おやすみ、パパ！」',
    ), [zoe(30, 66, T('Bonne nuit, Papa !', 'おやすみ、パパ！'), { flip: true }),
      S('🌙', 76, 20, 'la lune', 'つき', { anim: 'grow' }), S('⭐', 50, 16, 'l’étoile', 'ほし', { size: 0.6, anim: 'spin' }),
      prop('👨', 70, 62, T('Papa', 'パパ'), { says: T('Hmm ? Bonne nuit…', 'うん？ おやすみ…'), size: 1.3 })]),
    page('night', T(
      'Et Papa répond… « MEUH ! » Papa ?! Les papas ne font pas meuh ! Dans l’arbre, le perroquet rigole : hi hi hi !',
      'すると パパ が… 「モー！」 パパ？！ パパ、うし じゃ ない よ！ き の うえ で、オウム が くすくす！',
    ), [prop('👨', 62, 60, T('Papa', 'パパ'), { says: T('Meuh ! Oups… meuh !', 'モー！ あれ… モー！'), size: 1.4, anim: 'shake' }),
      zoe(28, 66, T('Papa ! Ha ha ha !', 'パパ！ あはは！'), { flip: true, anim: 'hop' }),
      parrot(86, 24, 'Hi hi hi ! Meuh !', 'くすくす！ モー！'), S('🌙', 50, 16, 'la lune', 'つき', { size: 0.7 })]),
  ],
  quiz: [
    ask(T('Qui a mélangé tous les cris ?', 'こえ を ごちゃまぜ に した の、だれ？'),
      [W('🐔', 'la poule', 'めんどり'), W('🦜', 'le perroquet', 'オウム'), W('🐷', 'le cochon', 'ぶた')], 1),
    ask(T('Qui dit coin coin ?', 'ガーガー って いう の、だれ？'),
      [W('🦆', 'le canard', 'あひる'), W('🐄', 'la vache', 'うし'), W('🐶', 'le chien', 'いぬ')], 0),
    ask(T('Qu’est-ce que Papa a dit à la fin ?', 'さいご に パパ が いった の、どれ？'),
      [W('🐶', 'Ouaf !', 'ワン！'), W('🐱', 'Miaou !', 'ニャー！'), W('🐄', 'Meuh !', 'モー！')], 2),
  ],
};
