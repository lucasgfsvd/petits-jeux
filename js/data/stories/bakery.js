// Big world, funny: the baker bear has a cold, so the little hedgehog bakes
// alone. Count the flour, pick raisins or chocolate… far too much yeast: the
// dough fills the bakery, and a giant loaf feeds the whole village.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const hog = (x, y, says, extra = {}) => prop('🦔', x, y, T('le petit hérisson', 'ハリネズミ くん'), { says, size: 1.2, ...extra });
const bear = (x, y, says, extra = {}) => prop('🐻', x, y, T('le boulanger ours', 'パンやさん の くま'), { says, size: 1.4, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const spoon = (x, y, fr, ja) => S('🥄', x, y, 'la cuillère de farine', 'こむぎこ の スプーン', { says: T(fr, ja), anim: 'spin' });
const dough = (x, y, size, says) => S('🍞', x, y, 'la pâte', 'パン の たね', { size, says, anim: 'grow' });
const friend = (e, x, y, fr, ja, nfr, nja) => S(e, x, y, fr, ja, { says: T(nfr, nja), anim: 'hop' });

export default {
  id: 'bakery',
  cover: '🥖',
  title: T('La boulangerie du petit hérisson', 'ハリネズミ くん の パンやさん'),
  pages: [
    page('dawn', T(
      'Il est très tôt. Le village dort encore. Mais dans la boulangerie, une petite lumière est allumée.',
      'まだ あさ はやい。 むら の みんな、まだ ねて いる。 でも パンやさん に、ちいさな あかり が ついて いる。',
    ), [S('🏠', 50, 50, 'la boulangerie', 'パンやさん', { size: 1.8 }),
      S('💡', 50, 22, 'la lumière', 'あかり', { anim: 'grow', says: T('Qui est réveillé ?', 'だれ か おきて いる よ？') }),
      S('🐓', 82, 66, 'le coq', 'にわとり', { says: T('Cocori… non, pas encore !', 'コケコッ… まだ はやい！'), anim: 'hop' }),
      S('🌙', 16, 20, 'la lune', 'つき', { size: 0.8 })]),
    page('bakery', T(
      'Le boulanger ours est malade. Atchoum ! « Petit hérisson, peux-tu faire le pain tout seul ? »',
      'パンやさん の くま、かぜ を ひいちゃった。 くしゅん！ 「ハリネズミ くん、ひとり で パン を やける かな？」',
    ), [bear(30, 60, T('Atchoum ! Atchoum !', 'くしゅん！ くしゅん！'), { anim: 'shake' }),
      hog(66, 66, T('Oui, je vais essayer !', 'うん、やって みる！'), { anim: 'hop', flip: true }),
      S('🤧', 30, 24, 'le rhume', 'かぜ', { says: T('Atchoum !', 'くしゅん！'), size: 0.8, anim: 'shake' }),
      S('🛏️', 84, 30, 'le lit', 'ベッド', { says: T('Au lit, monsieur l’ours !', 'くま さん、ねんね して！') })]),
    page('bakery', T(
      'D’abord, la farine : trois grosses cuillères. Compte avec lui : une, deux, trois !',
      'まず、こむぎこ。 おおきな スプーン で みっつ。 いっしょ に かぞえよう：いち、に、さん！',
    ), [spoon(26, 30, 'Une !', 'いち！'), spoon(50, 30, 'Deux !', 'に！'), spoon(74, 30, 'Trois !', 'さん！'),
      S('🥣', 50, 70, 'le bol', 'ボウル', { size: 1.4, anim: 'shake' }), hog(84, 70, T('Trois cuillères !', 'みっつ！'), { flip: true })]),
    page('bakery', T(
      'Puis un peu d’eau, une pincée de sel… et la levure, qui fait gonfler le pain. Il mélange : tourne, tourne !',
      'それから おみず と、おしお を ちょっぴり… それと パン を ふくらませる イースト。 まぜまぜ、ぐるぐる！',
    ), [S('💧', 20, 30, 'l’eau', 'おみず', { says: T('Glou glou !', 'とくとく！'), anim: 'hop' }),
      S('🧂', 40, 24, 'le sel', 'おしお', { says: T('Juste une pincée !', 'ちょっぴり だけ！'), anim: 'shake' }),
      S('🥣', 50, 68, 'le bol', 'ボウル', { size: 1.4, anim: 'spin', says: T('Tourne, tourne !', 'ぐるぐる！') }),
      hog(80, 66, T('Je mélange !', 'まぜまぜ！'), { anim: 'shake', flip: true })]),
    choice('bakery', T(
      'Qu’est-ce qu’on met dans le pain ? Des raisins secs ou du chocolat ? Choisis !',
      'パン に なに を いれる？ ほしぶどう？ それとも チョコレート？ えらんで！',
    ), [
      option('🍇', T('les raisins secs', 'ほしぶどう'), [
        page('bakery', T(
          'Un raisin pour la pâte, un raisin pour lui… miam ! Un pour la pâte, un pour lui… Il en reste juste assez !',
          'ほしぶどう、ひとつ パン に、ひとつ おくち に… もぐもぐ！ ひとつ パン に、ひとつ おくち に… ぎりぎり たりた！',
        ), [hog(36, 62, T('Chut ! Juste un !', 'しーっ！ ひとつ だけ！'), { anim: 'hop' }),
          S('🍇', 62, 40, 'les raisins secs', 'ほしぶどう', { says: T('Un pour toi, un pour moi !', 'ひとつ パン に、ひとつ ぼく に！'), anim: 'shake' }),
          S('🥣', 70, 72, 'le bol', 'ボウル', { size: 1.2 })]),
      ]),
      option('🍫', T('le chocolat', 'チョコレート'), [
        page('bakery', T(
          'Un morceau pour la pâte, un morceau pour lui… miam ! Oh, il a du chocolat sur le nez !',
          'チョコ、ひとつ パン に、ひとつ おくち に… もぐもぐ！ あれ、はな に チョコ が ついて いる よ！',
        ), [hog(36, 62, T('Quel nez ? Hi hi !', 'はな？ えへへ！'), { anim: 'hop' }),
          S('🍫', 62, 40, 'le chocolat', 'チョコレート', { says: T('Un pour toi, un pour moi !', 'ひとつ パン に、ひとつ ぼく に！'), anim: 'shake' }),
          S('🥣', 70, 72, 'le bol', 'ボウル', { size: 1.2 })]),
      ]),
    ]),
    page('bakery', T(
      'Oups ! Il a mis BEAUCOUP trop de levure. La pâte gonfle… elle gonfle… elle gonfle !',
      'あっ！ イースト を いれすぎ ちゃった！ パン の たね が ふくらんで… ふくらんで… ふくらんで！',
    ), [dough(52, 52, 1.8, T('Je grandis ! Je grandis !', 'おおきく なる よ！')),
      hog(18, 70, T('Oh non ! Arrête !', 'たいへん！ とまって！'), { anim: 'shake' }),
      S('🫙', 84, 70, 'la levure', 'イースト', { says: T('Oups, tout le pot !', 'あーあ、ぜんぶ！'), anim: 'shake' })]),
    page('bakery', T(
      'La pâte sort du bol, couvre la table, pousse la porte… BOUM ! Elle est plus grande que la boulangerie !',
      'たね が ボウル から でて、テーブル いっぱい、ドア を おして… どーん！ パンやさん より おおきい！',
    ), [dough(50, 50, 2.6, T('BOUM ! Je suis géante !', 'どーん！ おおきい でしょ！')),
      S('🚪', 88, 50, 'la porte', 'ドア', { says: T('Crac ! Ouverte !', 'ばたん！'), anim: 'shake' }),
      S('🐭', 14, 78, 'la souris', 'ねずみ', { says: T('Au secours ! Ha ha !', 'たすけて！ あはは！'), anim: 'hop' })]),
    page('bakery', T(
      'Le hérisson a une idée : on fait cuire un pain géant ! Le four chauffe… Hmmm, ça sent bon.',
      'ハリネズミ くん、ひらめいた：きょだい パン を やこう！ オーブン が あつく なって… いい におい。',
    ), [hog(24, 64, T('Un pain géant !', 'きょだい パン！'), { anim: 'hop' }),
      S('🔥', 56, 76, 'le four', 'オーブン', { says: T('Chaud, chaud !', 'あつい、あつい！'), anim: 'grow' }),
      S('🥖', 58, 40, 'le pain géant', 'きょだい パン', { size: 2, says: T('Hmmm, ça sent bon !', 'いい におい！'), anim: 'shake' })]),
    page('dawn', T(
      'Le soleil se lève. Tout le village sent la bonne odeur et arrive : toc, toc, toc !',
      'おひさま が のぼった。 いい におい に つられて、むら の みんな が きた：とん、とん、とん！',
    ), [S('☀️', 80, 18, 'le soleil', 'おひさま', { anim: 'spin' }),
      friend('🐰', 20, 70, 'le lapin', 'うさぎ', 'Ça sent bon !', 'いい におい！'),
      friend('🐄', 46, 66, 'la vache', 'うし', 'Meuh ! Du pain !', 'もー！ パン だ！'),
      friend('🐭', 66, 78, 'la souris', 'ねずみ', 'Couic ! J’ai faim !', 'ちゅー！ おなか すいた！'),
      S('🐓', 84, 62, 'le coq', 'にわとり', { says: T('Cocorico !', 'コケコッコー！'), anim: 'hop' })]),
    page('bakery', T(
      'Le pain géant est assez grand pour tous. Combien d’amis vont manger ? Compte-les : un, deux, trois, quatre, cinq !',
      'きょだい パン、みんな の ぶん ある よ！ なんにん で たべる？ かぞえよう：いち、に、さん、よん、ご！',
    ), [S('🥖', 50, 28, 'le pain géant', 'きょだい パン', { size: 1.8 }),
      friend('🐰', 12, 70, 'le lapin', 'うさぎ', 'Un !', 'いち！'), friend('🐄', 31, 72, 'la vache', 'うし', 'Deux !', 'に！'),
      friend('🐭', 50, 76, 'la souris', 'ねずみ', 'Trois !', 'さん！'), friend('🐓', 69, 72, 'le coq', 'にわとり', 'Quatre !', 'よん！'),
      friend('🐦', 88, 70, 'l’oiseau', 'ことり', 'Cinq !', 'ご！')]),
    page('bakery', T(
      'Le boulanger ours arrive en pyjama. Il voit le pain géant et rit : « Bravo, petit hérisson ! Demain, un peu moins de levure ! »',
      'パジャマ の くま さん が きた。 きょだい パン を みて、あはは！ 「すごい ね、ハリネズミ くん！ でも あした、イースト すこし だけ ね！」',
    ), [bear(30, 60, T('Ha ha ha ! Bravo !', 'あはは！ すごい！'), { anim: 'hop' }),
      hog(64, 66, T('Promis !', 'わかった！'), { anim: 'hop', flip: true }),
      S('🥖', 60, 30, 'le pain géant', 'きょだい パン', { size: 1.4, says: T('Miam, miam !', 'もぐもぐ！') }),
      S('❤️', 84, 24, 'le cœur', 'ハート', { anim: 'grow', size: 0.8 })]),
  ],
  quiz: [
    ask(T('Combien de cuillères de farine ?', 'こむぎこ、スプーン いくつ？'),
      [W('2️⃣', 'deux', 'に'), W('3️⃣', 'trois', 'さん'), W('5️⃣', 'cinq', 'ご')], 1),
    ask(T('Qui était malade ?', 'かぜ を ひいた の、だれ？'),
      [W('🦔', 'le hérisson', 'ハリネズミ'), W('🐄', 'la vache', 'うし'), W('🐻', 'l’ours', 'くま')], 2),
    ask(T('Pourquoi la pâte a-t-elle tant gonflé ?', 'たね が すごく ふくらんだ の、どうして？'),
      [W('🫙', 'trop de levure', 'イースト の いれすぎ'), W('🧂', 'trop de sel', 'おしお の いれすぎ'), W('💧', 'trop d’eau', 'おみず の いれすぎ')], 0),
  ],
};
