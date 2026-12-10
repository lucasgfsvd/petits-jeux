// Big world: a cardboard box becomes a rocket with the cat as captain.
// Countdown, bouncing on the Moon, a planet to pick, a lonely little alien
// who meets his first cat… and a star still shines in the box at dinner time.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const kid = (x, y, says, extra = {}) => prop('🧒', x, y, T('l’enfant', 'こども'), { says, ...extra });
const cat = (x, y, says, extra = {}) => prop('🐈', x, y, T('Capitaine Moustache', 'ヒゲ せんちょう'), { says, ...extra });
const alien = (x, y, says, extra = {}) => prop('👽', x, y, T('le petit extraterrestre', 'うちゅうじん'), { says, size: 1.3, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const num = (e, x, fr, ja) => S(e, x, 26, fr.toLowerCase(), ja, { says: T(`${fr} !`, `${ja}！`), anim: 'grow' });
const someone = S('👀', 70, 36, 'quelqu’un', 'だれか', { says: T('Psst…', 'じーっ…'), anim: 'grow' });

export default {
  id: 'space',
  cover: '🚀',
  title: T('La fusée en carton', 'ダンボール の ロケット'),
  pages: [
    page('home', T(
      'Dans le salon, il y a un grand carton vide. L’enfant a une idée : « On construit une fusée ! »',
      'リビング に おおきな ダンボール。 こども が ひらめいた：「ロケット を つくろう！」',
    ), [S('📦', 50, 62, 'le carton', 'ダンボール', { size: 1.8, anim: 'shake' }),
      kid(22, 62, T('Une fusée !', 'ロケット！'), { anim: 'hop' }), cat(80, 72, T('Miaou ?', 'にゃー？'), { flip: true }),
      S('✂️', 78, 30, 'les ciseaux', 'はさみ', { anim: 'shake' })]),
    page('home', T(
      'Des ciseaux, de la colle, des crayons… Voilà une fusée ! Le chat sera le capitaine : Capitaine Moustache !',
      'はさみ、のり、クレヨン… ロケット の できあがり！ ねこ が せんちょう：ヒゲ せんちょう！',
    ), [S('🚀', 50, 46, 'la fusée', 'ロケット', { size: 2, anim: 'grow' }),
      cat(78, 68, T('Miaou ! À vos ordres !', 'にゃー！ まかせて！'), { anim: 'hop', flip: true, size: 1.1 }),
      kid(20, 66, T('Bravo, capitaine !', 'よろしく、せんちょう！')), S('🖍️', 22, 24, 'le crayon', 'クレヨン', { anim: 'spin' })]),
    page('home', T(
      'Attache ta ceinture ! Compte à rebours : cinq, quatre, trois, deux, un… DÉCOLLAGE !',
      'シートベルト を しめて！ カウントダウン：ご、よん、さん、に、いち… はっしゃ！',
    ), [num('5️⃣', 12, 'Cinq', 'ご'), num('4️⃣', 31, 'Quatre', 'よん'), num('3️⃣', 50, 'Trois', 'さん'),
      num('2️⃣', 69, 'Deux', 'に'), num('1️⃣', 88, 'Un', 'いち'),
      S('🚀', 50, 68, 'la fusée', 'ロケット', { size: 1.6, anim: 'shake', says: T('DÉCOLLAGE !', 'はっしゃ！') })]),
    page('space', T(
      'La fusée monte, plus haut que les nuages, plus haut que les oiseaux… Voici l’espace ! Tout est noir et plein d’étoiles.',
      'ロケット、ぐんぐん のぼる。 くも より、とり より たかく… うちゅう だ！ まっくら で、ほし が いっぱい。',
    ), [S('🚀', 40, 46, 'la fusée', 'ロケット', { size: 1.6, enter: 'bottom', says: T('Vroooum !', 'ごおーっ！') }),
      S('🌍', 80, 72, 'la Terre', 'ちきゅう', { size: 1.4, says: T('Au revoir, la Terre !', 'ちきゅう、ばいばい！'), anim: 'spin' }),
      S('⭐', 16, 20, 'l’étoile', 'ほし', { anim: 'spin' }), S('⭐', 76, 18, 'l’étoile', 'ほし', { anim: 'spin', size: 0.8 })]),
    page('space', T(
      'Première escale : la Lune ! Ici, on saute très, très haut. Boiiing ! Capitaine Moustache fait des bonds de géant.',
      'さいしょ に ついた の、つき！ ここ で ジャンプ すると、すごく たかく とべる。 ぴょーん！ ヒゲ せんちょう、おおジャンプ！',
    ), [S('🌕', 50, 82, 'la Lune', 'つき', { size: 2.4 }),
      cat(36, 34, T('Boiiing !', 'ぴょーん！'), { anim: 'hop', size: 1.1 }),
      kid(66, 46, T('Je vole presque !', 'とんでる みたい！'), { anim: 'hop' })]),
    choice('space', T(
      'Où va la fusée maintenant ? Sur la planète rouge, ou sur la planète aux anneaux ? Choisis !',
      'つぎ、どこ へ いく？ あかい ほし？ それとも わっか の ほし？ えらんで！',
    ), [
      option('🔴', T('la planète rouge', 'あかい ほし'), [
        page('mars', T(
          'La planète rouge est pleine de poussière rouge. Atchoum ! Capitaine Moustache éternue. Et derrière un caillou… quelqu’un les regarde !',
          'あかい ほし、あかい すな が いっぱい。 くしゅん！ ヒゲ せんちょう が くしゃみ。 いし の うしろ から… だれか が みて いる！',
        ), [cat(28, 62, T('Atchoum !', 'くしゅん！'), { anim: 'shake', size: 1.1 }),
          S('🪨', 70, 64, 'le caillou', 'いし', { size: 1.5 }), someone,
          S('💨', 46, 50, 'la poussière', 'すな', { says: T('Fffff !', 'ふわっ！'), anim: 'grow' })]),
      ]),
      option('🪐', T('la planète aux anneaux', 'わっか の ほし'), [
        page('space', T(
          'Sur la planète aux anneaux, on glisse sur les anneaux comme sur un toboggan. Wiiiii ! Et derrière l’anneau… quelqu’un les regarde !',
          'わっか の ほし で、わっか を すべりだい に して… しゅーっ！ わっか の うしろ から… だれか が みて いる！',
        ), [S('🪐', 50, 64, 'la planète aux anneaux', 'わっか の ほし', { size: 2.4, anim: 'spin' }),
          kid(24, 36, T('Wiiiii !', 'しゅーっ！'), { anim: 'hop' }), someone]),
      ]),
    ]),
    page('space', T(
      'C’est un petit extraterrestre vert. Il est tout seul. « Salut… je n’ai pas d’amis ici. C’est quoi, cette boule de poils ? »',
      'みどり の ちいさな うちゅうじん。 ひとりぼっち。 「やあ… ここ、ともだち が いない の。 その ふわふわ、なに？」',
    ), [alien(64, 56, T('C’est quoi, ça ?', 'それ、なに？'), { anim: 'shake', flip: true }),
      cat(30, 64, T('Miaou !', 'にゃー！'), { anim: 'hop' }), kid(14, 50, T('Salut !', 'やあ！'))]),
    page('space', T(
      '« C’est un chat ! » Capitaine Moustache ronronne. Rrrr… L’extraterrestre rit : « Ça chatouille ! » Puis ils jouent à cache-cache derrière les étoiles.',
      '「ねこ だよ！」 ヒゲ せんちょう、ごろごろ… うちゅうじん、わらって：「くすぐったい！」 それから ほし の うしろ で かくれんぼ。',
    ), [alien(56, 52, T('Hi hi ! Ça chatouille !', 'あはは！ くすぐったい！'), { anim: 'hop' }),
      cat(36, 66, T('Rrrr… rrrr…', 'ごろごろ…'), { anim: 'grow' }),
      S('🌟', 80, 28, 'l’étoile', 'ほし', { says: T('Coucou ! Trouvé !', 'みーつけた！'), anim: 'spin' }),
      kid(84, 70, T('Un, deux, trois…', 'いち、に、さん…'), { flip: true })]),
    page('space', T(
      'Mais c’est l’heure de rentrer. L’extraterrestre leur donne une étoile qui brille. « Pour vous souvenir de moi ! »',
      'そろそろ かえる じかん。 うちゅうじん が ぴかぴか の ほし を くれた。 「わすれない で ね！」',
    ), [alien(66, 56, T('Revenez bientôt !', 'また きて ね！'), { flip: true }),
      S('🌟', 46, 36, 'l’étoile qui brille', 'ぴかぴか の ほし', { anim: 'grow', says: T('Pour toi !', 'どうぞ！') }),
      kid(24, 64, T('Merci ! Au revoir !', 'ありがとう！ ばいばい！'), { anim: 'hop' }),
      S('👋', 84, 30, 'au revoir', 'ばいばい', { anim: 'shake' })]),
    page('home', T(
      'Atterrissage dans le salon ! Boum ! « À table ! » appelle papa. Et dans le carton… l’étoile brille encore.',
      'リビング に ちゃくりく！ どすん！ 「ごはん だよ！」 と パパ。 ダンボール の なか で… ほし が まだ ぴかぴか。',
    ), [S('📦', 50, 66, 'le carton', 'ダンボール', { size: 1.8, anim: 'shake', says: T('Boum !', 'どすん！') }),
      S('🌟', 50, 40, 'l’étoile', 'ほし', { anim: 'grow', says: T('Je brille encore !', 'まだ ぴかぴか！') }),
      kid(18, 64, T('Quel voyage !', 'たのしかった！'), { anim: 'hop' }), cat(82, 72, T('Miaou… dodo.', 'にゃー… ねむい。'), { flip: true })]),
  ],
  quiz: [
    ask(T('Qui était le capitaine ?', 'せんちょう、だれ だった？'),
      [W('🧒', 'l’enfant', 'こども'), W('🐈', 'le chat', 'ねこ'), W('👽', 'l’extraterrestre', 'うちゅうじん')], 1),
    ask(T('Où saute-t-on très, très haut ?', 'すごく たかく とべる の、どこ？'),
      [W('🌕', 'sur la Lune', 'つき'), W('🌍', 'sur la Terre', 'ちきゅう'), W('🏠', 'à la maison', 'おうち')], 0),
    ask(T('Qu’est-ce que l’extraterrestre leur a donné ?', 'うちゅうじん が くれた の、なに？'),
      [W('🍎', 'une pomme', 'りんご'), W('🧦', 'une chaussette', 'くつした'), W('🌟', 'une étoile', 'ほし')], 2),
  ],
};
