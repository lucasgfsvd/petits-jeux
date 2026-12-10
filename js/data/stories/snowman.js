// Little world: a snowman wants to see summer. "Toc toc !" — each friend
// brings a piece of it, then they carry him to the beach (parasol + ice!).
import { T, W, prop, page, ask } from './kit.js';

const snowman = (x, y, says, extra = {}) => prop('⛄', x, y, T('le bonhomme de neige', 'ゆきだるま さん'), { says, size: 1.6, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const rabbit = (x, y, says, extra = {}) => prop('🐰', x, y, T('le lapin', 'うさぎ さん'), { says, ...extra });
const bird = (x, y, says, extra = {}) => prop('🐦', x, y, T('l’oiseau', 'ことり'), { says, size: 0.9, ...extra });
const bear = (x, y, says, extra = {}) => prop('🐻', x, y, T('l’ours', 'くま さん'), { says, size: 1.1, ...extra });
const knock = (x, y) => S('🚪', x, y, 'la porte', 'ドア', { says: T('Toc toc !', 'とんとん！'), anim: 'shake', size: 0.9 });

export default {
  id: 'snowman',
  cover: '⛄',
  title: T('Le bonhomme de neige veut voir l’été', 'ゆきだるま、なつ を みたい'),
  pages: [
    page('snow', T(
      'Voici le bonhomme de neige. Il a un nez de carotte et un chapeau.',
      'ゆきだるま さん だよ。 にんじん の はな と ぼうし。',
    ), [snowman(44, 58, T('Bonjour !', 'やあ！'), { anim: 'hop' }),
      S('🥕', 74, 70, 'la carotte', 'にんじん', { anim: 'spin' }), S('🎩', 76, 30, 'le chapeau', 'ぼうし', { anim: 'hop' }),
      S('❄️', 16, 24, 'le flocon', 'ゆき', { anim: 'spin' })]),
    page('snow', T(
      'Le bonhomme de neige est un peu triste. « Je voudrais voir l’été ! »',
      'ゆきだるま さん、ちょっと しょんぼり。 「なつ を みて みたい な！」',
    ), [snowman(40, 58, T('L’été, c’est comment ?', 'なつ って、どんな の？'), { anim: 'shake' }),
      rabbit(74, 66, T('On va t’aider !', 'てつだう よ！'), { anim: 'hop', enter: 'right' }),
      S('❄️', 80, 22, 'le flocon', 'ゆき', { anim: 'spin' })]),
    page('snow', T(
      'Toc toc ! Le lapin apporte une fleur. « L’été, ce sont les fleurs ! »',
      'とんとん！ うさぎ さん が おはな を もって きた。 「なつ って、おはな だよ！」',
    ), [knock(84, 44), rabbit(66, 66, T('Une fleur pour toi !', 'おはな、どうぞ！'), { flip: true }),
      S('🌻', 54, 40, 'la fleur', 'ひまわり', { anim: 'grow', says: T('Que c’est joli !', 'きれい！') }),
      snowman(28, 58, T('Oh, que c’est joli !', 'わあ、きれい！'), { anim: 'hop' })]),
    page('snow', T(
      'Toc toc ! L’oiseau apporte un coquillage. « L’été, c’est la mer ! »',
      'とんとん！ ことり が かいがら を もって きた。 「なつ って、うみ だよ！」',
    ), [knock(84, 44), bird(66, 40, T('Écoute la mer !', 'うみ の おと、きいて！'), { flip: true, enter: 'right' }),
      S('🐚', 56, 72, 'le coquillage', 'かいがら', { says: T('Chhh… chhh… la mer !', 'ざざーん… ざざーん…'), anim: 'shake' }),
      snowman(28, 58, T('J’entends la mer !', 'うみ の おと だ！'), { anim: 'hop' })]),
    page('snow', T(
      'Toc toc ! L’ours apporte une glace. « L’été, ce sont les glaces ! »',
      'とんとん！ くま さん が アイス を もって きた。 「なつ って、アイス だよ！」',
    ), [knock(84, 44), bear(66, 64, T('Une glace à la fraise !', 'いちご の アイス！'), { flip: true }),
      S('🍦', 52, 40, 'la glace', 'アイス', { anim: 'spin', says: T('Miam !', 'おいしい！') }),
      snowman(26, 58, T('Miam, c’est froid !', 'つめたくて おいしい！'), { anim: 'hop' })]),
    page('beach', T(
      'Ses amis le portent jusqu’à la plage. Ho hisse ! Voilà le vrai été !',
      'みんな で ゆきだるま さん を うみ へ はこぼう。 よいしょ、よいしょ！ ほんとう の なつ だ！',
    ), [snowman(46, 56, T('Ho hisse !', 'よいしょ！'), { enter: 'left', size: 1.4 }),
      rabbit(24, 74, T('Ho hisse !', 'よいしょ！'), { anim: 'hop' }), bear(70, 72, T('Ho hisse !', 'よいしょ！'), { anim: 'hop', flip: true }),
      S('🌊', 84, 30, 'la mer', 'うみ', { anim: 'shake' }), S('☀️', 16, 18, 'le soleil', 'おひさま', { anim: 'spin' })]),
    page('beach', T(
      'Oh là là, le soleil chauffe ! Le bonhomme de neige fond un peu. Plic, ploc !',
      'あれれ、おひさま が あつい！ ゆきだるま さん、すこし とけて きた。 ぽた、ぽた！',
    ), [snowman(46, 56, T('J’ai chaud ! Plic, ploc !', 'あつーい！ ぽた、ぽた！'), { anim: 'shake' }),
      S('☀️', 80, 20, 'le soleil', 'おひさま', { size: 1.3, anim: 'grow', says: T('Il fait chaud !', 'あつい よ！') }),
      S('💧', 32, 80, 'la goutte', 'しずく', { says: T('Plic !', 'ぽた！'), size: 0.8, anim: 'hop' }),
      S('💧', 60, 82, 'la goutte', 'しずく', { says: T('Ploc !', 'ぽた！'), size: 0.8, anim: 'hop' })]),
    page('beach', T(
      'Vite, un parasol ! Et des glaçons tout autour. Ahhh, c’est frais !',
      'いそいで、パラソル！ まわり に こおり も！ ふう、すずしい！',
    ), [S('⛱️', 48, 36, 'le parasol', 'パラソル', { size: 1.6, anim: 'shake' }),
      snowman(48, 66, T('Ahhh, c’est bon !', 'ふう、きもちいい！'), { size: 1.3, anim: 'hop' }),
      S('🧊', 24, 78, 'le glaçon', 'こおり', { says: T('Brrr, c’est frais !', 'ひんやり！'), anim: 'spin' }),
      S('🧊', 74, 80, 'le glaçon', 'こおり', { says: T('Brrr, c’est frais !', 'ひんやり！'), anim: 'spin' })]),
    page('beach', T(
      'Le bonhomme de neige regarde la mer et mange une glace. « Merci, mes amis ! J’ai vu l’été ! »',
      'ゆきだるま さん、うみ を みて アイス を ぺろり。 「みんな、ありがとう！ なつ、みれた よ！」',
    ), [snowman(40, 60, T('J’ai vu l’été !', 'なつ、みれた よ！'), { size: 1.4, anim: 'hop' }),
      S('🍦', 58, 44, 'la glace', 'アイス', { anim: 'spin' }), S('⛱️', 22, 32, 'le parasol', 'パラソル', { size: 1.1 }),
      rabbit(70, 76, T('Youpi !', 'わーい！'), { anim: 'hop' }), bird(84, 30, T('Cui cui !', 'ぴぴっ！'), { flip: true })]),
  ],
  quiz: [
    ask(T('Qu’est-ce que l’ours a apporté ?', 'くま さん が もって きた の、どれ？'),
      [W('🌻', 'la fleur', 'ひまわり'), W('🐚', 'le coquillage', 'かいがら'), W('🍦', 'la glace', 'アイス')], 2),
    ask(T('Qu’est-ce qui fait fondre le bonhomme de neige ?', 'ゆきだるま さん を とかした の、なに？'),
      [W('☀️', 'le soleil', 'おひさま'), W('🌙', 'la lune', 'つき'), W('❄️', 'la neige', 'ゆき')], 0),
    ask(T('Quel est son nez ?', 'ゆきだるま さん の はな、どれ？'),
      [W('🍌', 'la banane', 'バナナ'), W('🥕', 'la carotte', 'にんじん'), W('🍎', 'la pomme', 'りんご')], 1),
  ],
};
