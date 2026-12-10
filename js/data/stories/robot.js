// Little world: a little robot can only walk "bip, bop". At the party, four
// friends each show him one move (flap, hop, wiggle, spin); together it's a dance.
import { T, W, prop, page, ask } from './kit.js';

const robot = (x, y, says, extra = {}) => prop('🤖', x, y, T('le petit robot', 'ロボット'), { says, size: 1.4, ...extra });
const S = (e, x, y, fr, ja, extra = {}) => prop(e, x, y, T(fr, ja), extra);
const bird = (x, y, extra = {}) => prop('🐦', x, y, T('l’oiseau', 'ことり'), { says: T('Flap, flap !', 'ぱたぱた！'), anim: 'shake', ...extra });
const frog = (x, y, extra = {}) => prop('🐸', x, y, T('la grenouille', 'カエル'), { says: T('Hop, hop !', 'ぴょん ぴょん！'), anim: 'hop', ...extra });
const snake = (x, y, extra = {}) => prop('🐍', x, y, T('le serpent', 'ヘビ'), { says: T('Ondule, ondule !', 'くねくね！'), anim: 'shake', ...extra });
const cat = (x, y, extra = {}) => prop('🐈', x, y, T('le chat', 'ねこ'), { says: T('Tourne, tourne !', 'くるくる！'), anim: 'spin', ...extra });
const music = (x, y) => S('🎶', x, y, 'la musique', 'おんがく', { says: T('La la la !', 'ラララ！'), anim: 'grow' });

export default {
  id: 'robot',
  cover: '🤖',
  title: T('Le petit robot apprend à danser', 'ロボット の ダンス'),
  pages: [
    page('home', T(
      'Voici le petit robot. Il sait marcher : bip, bop, bip, bop.',
      'ちいさな ロボット だよ。 あるく の、じょうず：ピッ、ポッ、ピッ、ポッ。',
    ), [robot(40, 60, T('Bip, bop ! Bip, bop !', 'ピッ、ポッ！ ピッ、ポッ！'), { anim: 'hop', enter: 'left' }),
      S('🔋', 74, 70, 'la pile', 'でんち', { says: T('Plein d’énergie !', 'げんき いっぱい！'), anim: 'grow' }),
      S('🔧', 78, 32, 'la clé', 'スパナ', { anim: 'spin' })]),
    page('party', T(
      'Ce soir, c’est la fête ! Tout le monde danse. Mais le petit robot ne sait pas danser.',
      'こんや、パーティー！ みんな おどって いる。 でも ロボット、ダンス が わからない。',
    ), [robot(30, 62, T('Comment on fait ?', 'どう やる の？'), { anim: 'shake' }),
      music(54, 24), S('🎈', 84, 26, 'le ballon', 'ふうせん', { anim: 'hop' }),
      S('🥁', 72, 70, 'le tambour', 'たいこ', { says: T('Boum, boum !', 'どん、どん！'), anim: 'shake' })]),
    page('party', T(
      'L’oiseau lui montre : on bat des ailes. Flap, flap !',
      'ことり が おしえて くれた：はね を ぱたぱた！',
    ), [bird(66, 40, { size: 1.3, flip: true }),
      robot(32, 62, T('Flap, flap ! Bip !', 'ぱたぱた！ ピッ！'), { anim: 'shake' }), music(84, 76)]),
    page('party', T(
      'La grenouille lui montre : on saute. Hop, hop !',
      'カエル が おしえて くれた：ぴょん ぴょん ジャンプ！',
    ), [frog(66, 64, { size: 1.3, flip: true }),
      robot(32, 62, T('Hop, hop ! Bop !', 'ぴょん ぴょん！ ポッ！'), { anim: 'hop' }), music(84, 24)]),
    page('party', T(
      'Le serpent lui montre : on se tortille. Ondule, ondule !',
      'ヘビ が おしえて くれた：くねくね！',
    ), [snake(66, 64, { size: 1.3, flip: true }),
      robot(32, 62, T('Ondule, ondule ! Bip !', 'くねくね！ ピッ！'), { anim: 'shake' }), music(84, 24)]),
    page('party', T(
      'Le chat lui montre : on tourne. Tourne, tourne !',
      'ねこ が おしえて くれた：くるくる まわろう！',
    ), [cat(66, 64, { size: 1.3, flip: true }),
      robot(32, 62, T('Tourne, tourne ! Bop !', 'くるくる！ ポッ！'), { anim: 'spin' }), music(84, 24)]),
    page('party', T(
      'Le petit robot fait tout : flap, hop, ondule… et tourne ! Il danse ! Touche ses amis !',
      'ロボット、ぜんぶ やって みた：ぱたぱた、ぴょん、くねくね… くるくる！ おどれた！ みんな に さわって！',
    ), [robot(50, 50, T('Je danse ! Bip, bop !', 'おどれた！ ピッ、ポッ！'), { anim: 'grow' }),
      bird(18, 26), frog(18, 74), snake(82, 74, { flip: true }), cat(82, 28, { flip: true })]),
    page('party', T(
      'Tout le monde danse avec le petit robot. Bip, bop, youpi ! Et toi, tu danses ?',
      'みんな で ロボット と いっしょ に おどろう。 ピッ、ポッ、わーい！ きみ も おどろう！',
    ), [robot(50, 58, T('Danse avec moi !', 'いっしょ に おどろう！'), { anim: 'spin' }),
      S('🪩', 50, 18, 'la boule à facettes', 'ミラーボール', { anim: 'spin' }), S('🎉', 18, 24, 'la fête', 'パーティー', { anim: 'grow' }),
      frog(22, 74), cat(80, 72, { flip: true })]),
  ],
  quiz: [
    ask(T('Qui a appris à danser ?', 'ダンス を おぼえた の、だれ？'),
      [W('🤖', 'le petit robot', 'ロボット'), W('🐸', 'la grenouille', 'カエル'), W('🐈', 'le chat', 'ねこ')], 0),
    ask(T('Qui bat des ailes ?', 'はね を ぱたぱた する の、だれ？'),
      [W('🐍', 'le serpent', 'ヘビ'), W('🐦', 'l’oiseau', 'ことり'), W('🐸', 'la grenouille', 'カエル')], 1),
    ask(T('Qui saute : hop, hop ?', 'ぴょん ぴょん とぶ の、だれ？'),
      [W('🐈', 'le chat', 'ねこ'), W('🐍', 'le serpent', 'ヘビ'), W('🐸', 'la grenouille', 'カエル')], 2),
  ],
};
