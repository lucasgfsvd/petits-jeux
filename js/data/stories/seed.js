// Big world: a girl's sunflower seed grows through the weather and the seasons.
import { T, W, prop, page, ask } from './kit.js';

const lila = (x, y, says, extra = {}) => prop('👧', x, y, T('Lila', 'リラ'), { says, ...extra });

export default {
  id: 'seed',
  cover: '🌻',
  title: T('La graine de Lila', 'リラ の たね'),
  pages: [
    page('garden', T(
      'C’est le printemps. Lila trouve une toute petite graine. « Je vais la planter ! » dit-elle.',
      'はる です。 リラ が ちいさな たね を みつけました。 「うえて みよう！」',
    ), [lila(30, 62, T('Une petite graine ! Je vais la planter.', 'ちいさな たね！ うえて みる ね。')),
      prop('🌰', 52, 72, T('la graine', 'たね'), { size: 0.6, anim: 'spin' }),
      prop('🌷', 72, 66, T('la tulipe', 'チューリップ'), { size: 0.8 }),
      prop('☀️', 85, 16, T('le soleil', 'たいよう'), { anim: 'spin' })]),
    page('garden', T(
      'Lila fait un trou dans la terre avec sa pelle. Elle met la graine dedans et la recouvre.',
      'リラ が スコップ で つち に あな を ほりました。 たね を いれて、つち を かけます。',
    ), [lila(28, 62, T('Dors bien, petite graine !', 'おやすみ、ちいさな たね！'), { flip: true }),
      prop('🪏', 50, 64, T('la pelle', 'スコップ'), { anim: 'shake' }),
      prop('🪱', 66, 80, T('le ver de terre', 'みみず'), { size: 0.7, says: T('Je vais aider la graine !', 'たね を てつだう よ！') }),
      prop('🦋', 78, 30, T('le papillon', 'ちょうちょ'), { enter: 'right' })]),
    page('rain', T(
      'Il pleut ! Plic, ploc, plic. La pluie donne à boire à la graine.',
      'あめ が ふって きました。 ぽつ、ぽつ、ぽつ。 たね が おみず を のみます。',
    ), [prop('🌧️', 25, 18, T('la pluie', 'あめ'), { anim: 'shake' }),
      prop('🌧️', 70, 20, T('la pluie', 'あめ'), { anim: 'shake' }),
      prop('☂️', 40, 58, T('le parapluie', 'かさ'), { size: 1.1, says: T('Lila reste au sec sous le parapluie.', 'リラ、かさ の した で ぬれない よ。') }),
      prop('🐸', 76, 76, T('la grenouille', 'かえる'), { says: T('Croâ ! J’adore la pluie !', 'けろけろ！ あめ、だいすき！') })]),
    page('garden', T(
      'Un, deux, trois jours passent. Le soleil brille. Oh ! Une petite pousse verte sort de la terre !',
      'いち、に、さん にち たちました。 おひさま が ぽかぽか。 あっ！ みどり の め が でた！',
    ), [lila(25, 62, T('Elle a poussé !', 'め が でた！'), { flip: true }),
      prop('🌱', 52, 70, T('la pousse', 'め'), { anim: 'grow', says: T('Coucou ! Je suis une petite pousse !', 'こんにちは！ ちいさな め だよ！') }),
      prop('☀️', 80, 16, T('le soleil', 'たいよう'), { anim: 'spin' }),
      prop('🐞', 74, 72, T('la coccinelle', 'てんとうむし'), { size: 0.7 })]),
    page('garden', T(
      'Un escargot arrive tout doucement. « Je peux manger tes feuilles ? » « Non, s’il te plaît ! » dit Lila.',
      'かたつむり が ゆっくり きました。 「はっぱ、たべて も いい？」 「だめ だめ！」 と リラ。',
    ), [lila(22, 60, T('Non, s’il te plaît, pas ma fleur !', 'だめ だめ、わたし の はな だよ！'), { flip: true }),
      prop('🌿', 48, 64, T('la petite plante', 'ちいさな くさ'), { size: 1.1 }),
      prop('🐌', 76, 76, T('l’escargot', 'かたつむり'), { enter: 'right', says: T('D’accord, je vais manger l’herbe là-bas.', 'わかった、あっち の くさ を たべる ね。') }),
      prop('🥬', 88, 46, T('la salade', 'レタス'), { size: 0.8 })]),
    page('meadow', T(
      'C’est l’été. Il fait chaud. La plante grandit, grandit… Elle est aussi grande que Lila !',
      'なつ に なりました。 あつい ね。 くさ が ぐんぐん のびて、リラ と おなじ くらい！',
    ), [lila(30, 62, T('Tu es aussi grande que moi !', 'わたし と おなじ せ だ ね！')),
      prop('🌻', 58, 54, T('le tournesol', 'ひまわり'), { size: 1.6, anim: 'grow' }),
      prop('🐝', 78, 30, T('l’abeille', 'はち'), { enter: 'right', says: T('Bzzz ! Je viens boire le nectar !', 'ぶーん！ みつ を のみ に きた よ！') }),
      prop('☀️', 14, 16, T('le soleil', 'たいよう'), { anim: 'spin' })]),
    page('meadow', T(
      'Le vent souffle très fort. Fiou ! Le tournesol se penche, mais il ne tombe pas. Il est solide !',
      'かぜ が びゅー と ふきました。 ひまわり が ゆれる。 でも たおれない よ。 つよい ね！',
    ), [prop('🌬️', 18, 30, T('le vent', 'かぜ'), { enter: 'left', says: T('Fiou ! Fiou !', 'びゅー！ びゅー！') }),
      prop('🌻', 58, 54, T('le tournesol', 'ひまわり'), { size: 1.6, anim: 'shake' }),
      prop('🍃', 80, 26, T('la feuille', 'はっぱ'), { anim: 'spin' }),
      lila(85, 70, T('Tiens bon, mon tournesol !', 'がんばれ、ひまわり！'), { size: 0.9, flip: true })]),
    page('garden', T(
      'Lila compte les jours sur son calendrier. Trente jours ! Le tournesol est plus grand qu’elle maintenant.',
      'リラ が カレンダー で ひ を かぞえます。 さんじゅう にち！ ひまわり が リラ より おおきく なった！',
    ), [lila(28, 66, T('Trente jours ! Tu es géant !', 'さんじゅう にち！ おおきい なあ！')),
      prop('🌻', 56, 46, T('le tournesol', 'ひまわり'), { size: 2, anim: 'grow' }),
      prop('📅', 82, 68, T('le calendrier', 'カレンダー'), { says: T('Un, deux, trois… trente jours !', 'いち、に、さん… さんじゅう にち！') }),
      prop('🐝', 80, 22, T('l’abeille', 'はち'), { size: 0.7 })]),
    page('autumn', T(
      'C’est l’automne. Les feuilles tombent. La fleur est pleine de graines. Les oiseaux viennent les manger.',
      'あき に なりました。 はっぱ が ひらひら。 はな に たね が いっぱい。 とり が たべ に きた よ。',
    ), [prop('🌻', 45, 46, T('le tournesol', 'ひまわり'), { size: 1.6 }),
      prop('🐦', 72, 30, T('l’oiseau', 'とり'), { enter: 'right', says: T('Cui cui ! Merci pour les graines !', 'ぴよぴよ！ たね を ありがとう！') }),
      prop('🍂', 18, 28, T('la feuille', 'はっぱ'), { anim: 'spin' }),
      prop('🍂', 85, 72, T('la feuille', 'はっぱ'), { anim: 'spin', size: 0.7 }),
      lila(20, 70, T('Mangez bien, les oiseaux !', 'たくさん たべて ね、とり さん！'), { size: 0.9, flip: true })]),
    page('garden', T(
      'Lila garde une graine dans sa poche. Au printemps prochain, elle la plantera. Et tout recommencera !',
      'リラ が たね を ひとつ ポケット に いれました。 また はる に うえよう ね。',
    ), [lila(40, 62, T('À l’année prochaine, petite graine !', 'また らいねん ね、ちいさな たね！')),
      prop('🌰', 62, 52, T('la graine', 'たね'), { size: 0.7, anim: 'hop' }),
      prop('🌸', 82, 30, T('la fleur', 'はな'), { anim: 'grow', says: T('Le printemps reviendra !', 'また はる が くる よ！') }),
      prop('❤️', 20, 28, T('le cœur', 'ハート'), { anim: 'grow' })]),
  ],
  quiz: [
    ask(T('Qu’est-ce que Lila a planté ?', 'リラ が うえた の、どれ？'),
      [W('🍎', 'la pomme', 'りんご'), W('🌰', 'la graine', 'たね'), W('🥕', 'la carotte', 'にんじん')], 1),
    ask(T('Qui donne à boire à la graine ?', 'たね に おみず を あげた の、なに？'),
      [W('🌧️', 'la pluie', 'あめ'), W('🌬️', 'le vent', 'かぜ'), W('❄️', 'la neige', 'ゆき')], 0),
    ask(T('Quelle fleur a poussé ?', 'さいた はな、どれ？'),
      [W('🌷', 'la tulipe', 'チューリップ'), W('🌹', 'la rose', 'ばら'), W('🌻', 'le tournesol', 'ひまわり')], 2),
  ],
};
