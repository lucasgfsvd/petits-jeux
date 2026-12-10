// Big world: a little fox, a bit scared of the dark, joins the lantern walk;
// a baby squirrel is missing, the fox leads the search (count the lanterns,
// pick a path, find him asleep under a mushroom) and forgets his fear.
import { T, W, prop, page, ask, choice, option } from './kit.js';

const fox = (x, y, says, extra = {}) => prop('🦊', x, y, T('le petit renard', 'こぎつね'), { says, size: 1.2, ...extra });
const lantern = (x, y, says, extra = {}) => prop('🏮', x, y, T('la lanterne', 'ちょうちん'), { says, anim: 'shake', ...extra });
const mum = (x, y, says, extra = {}) => prop('🐿️', x, y, T('maman écureuil', 'リス の ママ'), { says, size: 1.2, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const notHere = T('Pas ici…', 'ここ じゃ ない…');
const seen = T('J’ai vu un petit écureuil… près des champignons !', 'ちいさな リス、きのこ の ほう で みた よ！');

export default {
  id: 'lanterns',
  cover: '🏮',
  title: T('La nuit des lanternes', 'ちょうちん の よる'),
  pages: [
    page('forest', T(
      'Ce soir, dans la forêt, c’est la fête des lanternes. Le petit renard a une lanterne toute rouge.',
      'こんや、もり で ちょうちん の おまつり。 こぎつね、まっか な ちょうちん を もって いる よ。',
    ), [fox(36, 64, T('Ma belle lanterne !', 'ぼく の ちょうちん！'), { anim: 'hop' }),
      lantern(56, 40, T('Je brille !', 'ぴかぴか！')), S('🌲', 84, 44, 'le sapin', 'き', { size: 1.4 }),
      S('🍂', 16, 82, 'les feuilles', 'はっぱ', { anim: 'spin' })]),
    page('night', T(
      'Mais la nuit tombe. Le petit renard a un peu peur du noir. « Il fait tout noir… »',
      'でも よる に なった。 こぎつね、くらい の が ちょっと こわい。 「まっくら だ…」',
    ), [fox(40, 66, T('J’ai un peu peur…', 'ちょっと こわい…'), { anim: 'shake' }),
      prop('🦉', 78, 40, T('la chouette', 'ふくろう'), { says: T('Hou hou ! N’aie pas peur !', 'ほーほー！ こわく ない よ！'), size: 1.1 }),
      S('🌙', 18, 20, 'la lune', 'つき', { anim: 'grow' })]),
    page('night', T(
      'Ses amis arrivent avec leurs lanternes : le lapin, l’ours et la chouette. Combien de lanternes en tout ? Compte-les !',
      'おともだち が きた。 うさぎ と くま と ふくろう、みんな ちょうちん を もって いる。 ちょうちん、ぜんぶ で いくつ？ かぞえて！',
    ), [lantern(16, 30, T('Une !', 'いち！')), lantern(38, 22, T('Deux !', 'に！')),
      lantern(62, 22, T('Trois !', 'さん！')), lantern(84, 30, T('Quatre !', 'よん！')),
      fox(16, 74, T('Quatre lanternes !', 'よっつ だ！')), S('🐰', 40, 74, 'le lapin', 'うさぎ', { anim: 'hop' }),
      S('🐻', 64, 72, 'l’ours', 'くま', { anim: 'hop' }), S('🦉', 86, 70, 'la chouette', 'ふくろう', { says: T('Hou hou !', 'ほーほー！') })]),
    page('night', T(
      'Tout à coup, maman écureuil arrive en courant : « Mon bébé a disparu ! Il est parti jouer dans la forêt ! »',
      'とつぜん、リス の ママ が はしって きた。 「あかちゃん が いない の！ もり へ あそび に いっちゃった！」',
    ), [mum(64, 62, T('Où est mon bébé ?', 'あかちゃん、どこ？'), { anim: 'shake', enter: 'right', flip: true }),
      fox(28, 66, T('On va le chercher !', 'さがし に いこう！'), { anim: 'hop' }), lantern(46, 34, T('Je vais éclairer !', 'てらして あげる！'))]),
    page('night', T(
      'Le petit renard lève sa lanterne bien haut. « Venez ! On le cherche tous ensemble ! » Il a oublié qu’il avait peur.',
      'こぎつね、ちょうちん を たかく あげた。 「みんな、いこう！ いっしょ に さがそう！」 もう こわく ない。',
    ), [fox(36, 64, T('Venez, tout le monde !', 'みんな、いこう！'), { anim: 'grow', size: 1.4 }),
      lantern(36, 26, T('Plus haut !', 'もっと たかく！'), { anim: 'hop' }),
      S('🐰', 66, 72, 'le lapin', 'うさぎ', { says: T('On te suit !', 'ついて いく よ！'), anim: 'hop' }),
      S('🐻', 86, 66, 'l’ours', 'くま', { says: T('On te suit !', 'ついて いく よ！'), anim: 'hop' })]),
    choice('night', T(
      'Deux chemins : le long de la rivière, ou sous les grands arbres ? Choisis !',
      'みち が ふたつ：かわ の みち？ それとも おおきな き の みち？ えらんで！',
    ), [
      option('🌊', T('la rivière', 'かわ'), [
        page('night', T(
          'Au bord de la rivière, les grenouilles chantent. Croa, croa ! Une grenouille dit : « J’ai vu un petit écureuil… près des champignons ! »',
          'かわ の そば で、カエル が うたって いる。 けろけろ！ 「ちいさな リス、きのこ の ほう で みた よ！」',
        ), [prop('🐸', 60, 70, T('la grenouille', 'カエル'), { says: seen, anim: 'hop', size: 1.2 }),
          S('🌊', 50, 88, 'la rivière', 'かわ', { anim: 'shake' }), fox(24, 62, T('Merci, grenouille !', 'ありがとう、カエル さん！')),
          lantern(84, 34, T('Par ici !', 'こっち！'))]),
      ]),
      option('🌳', T('les grands arbres', 'おおきな き'), [
        page('night', T(
          'Sous les grands arbres, les lucioles brillent. Une luciole dit : « J’ai vu un petit écureuil… près des champignons ! »',
          'おおきな き の した で、ほたる が ぴかぴか。 「ちいさな リス、きのこ の ほう で みた よ！」',
        ), [S('✨', 62, 36, 'les lucioles', 'ほたる', { says: seen, anim: 'spin', size: 1.2 }),
          S('🌳', 84, 56, 'le grand arbre', 'おおきな き', { size: 1.6 }), fox(24, 66, T('Merci, lucioles !', 'ありがとう、ほたる さん！')),
          lantern(44, 30, T('Par ici !', 'こっち！'))]),
      ]),
    ]),
    page('night', T(
      'Voici les champignons ! Derrière lequel se cache le bébé écureuil ? Touche les champignons !',
      'きのこ が いっぱい！ リス の あかちゃん、どの きのこ の うしろ？ きのこ を さわって みて！',
    ), [S('🍄', 22, 62, 'le champignon', 'きのこ', { says: notHere, anim: 'shake', size: 1.3 }),
      S('🍄', 50, 70, 'le champignon', 'きのこ', { says: notHere, anim: 'shake', size: 1.3 }),
      S('🍄', 78, 62, 'le champignon', 'きのこ', { says: T('Ici ! Je vois une petite queue !', 'いた！ しっぽ が みえる！'), anim: 'hop', size: 1.3 }),
      lantern(50, 26, T('Je t’éclaire !', 'てらす よ！'))]),
    page('night', T(
      'Le voilà ! Le bébé écureuil dort, tout rond, sur un lit de feuilles. Chut… il ronfle tout doucement.',
      'いた！ リス の あかちゃん、はっぱ の うえ で まるく なって ねて いる。 しーっ… すーすー。',
    ), [prop('🐿️', 50, 66, T('le bébé écureuil', 'リス の あかちゃん'), { says: T('Zzz… Zzz…', 'すー… すー…'), anim: 'grow' }),
      S('🍂', 50, 84, 'les feuilles', 'はっぱ', { size: 1.4 }), S('💤', 66, 44, 'le dodo', 'ねんね', { says: T('Chut…', 'しーっ…'), anim: 'grow' }),
      fox(20, 62, T('Chut… il dort.', 'しーっ… ねて いる よ。'))]),
    page('night', T(
      'Tout le monde rentre en file avec les lanternes. Maman écureuil fait un gros câlin à son bébé. « Merci, petit renard ! »',
      'みんな で ちょうちん を もって かえろう。 リス の ママ、あかちゃん を ぎゅっ。 「こぎつね くん、ありがとう！」',
    ), [mum(66, 62, T('Merci, petit renard !', 'こぎつね くん、ありがとう！'), { flip: true }),
      prop('🐿️', 80, 72, T('le bébé écureuil', 'リス の あかちゃん'), { says: T('Bonsoir, maman !', 'ママ！'), size: 0.9, anim: 'hop', flip: true }),
      fox(30, 66, T('De rien !', 'どういたしまして！'), { anim: 'hop' }), lantern(30, 30, T('On rentre !', 'かえろう！'))]),
    page('night', T(
      'Les lanternes brillent comme des étoiles. Le petit renard sourit : « La nuit, ça ne fait pas peur… avec des amis ! »',
      'ちょうちん が ほし みたい に ぴかぴか。 こぎつね、にっこり。 「よる も こわく ない ね… ともだち と いっしょ なら！」',
    ), [fox(44, 66, T('Je n’ai plus peur !', 'もう こわく ない！'), { anim: 'hop', size: 1.4 }),
      lantern(20, 40, T('Je brille !', 'ぴかぴか！')), lantern(70, 36, T('Je brille !', 'ぴかぴか！')),
      S('⭐', 40, 16, 'l’étoile', 'ほし', { anim: 'spin', size: 0.8 }), S('⭐', 86, 18, 'l’étoile', 'ほし', { anim: 'spin', size: 0.8 })]),
  ],
  quiz: [
    ask(T('Qui était perdu ?', 'まいご に なった の、だれ？'),
      [W('🐰', 'le lapin', 'うさぎ'), W('🐿️', 'le bébé écureuil', 'リス の あかちゃん'), W('🐻', 'l’ours', 'くま')], 1),
    ask(T('Combien de lanternes as-tu comptées ?', 'ちょうちん、いくつ かぞえた？'),
      [W('2️⃣', 'deux', 'に'), W('6️⃣', 'six', 'ろく'), W('4️⃣', 'quatre', 'よん')], 2),
    ask(T('Où dormait le bébé écureuil ?', 'リス の あかちゃん、どこ で ねて いた？'),
      [W('🍂', 'sur des feuilles', 'はっぱ の うえ'), W('🛏️', 'dans un lit', 'ベッド'), W('🌊', 'dans la rivière', 'かわ')], 0),
  ],
};
