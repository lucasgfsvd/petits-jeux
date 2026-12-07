// Sentences for the sports games (kart race, football, basketball).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];

const S = {
  pickDriver: { fr: 'Choisis ton pilote !', ja: 'ドライバー を えらんで ね！' },
  countdown: { fr: ['Trois', 'Deux', 'Un', 'Partez !'], ja: ['さん', 'に', 'いち', 'スタート！'] },
  steer: { fr: 'Pose ton doigt pour tourner. Attrape les étoiles !', ja: 'ゆび で ハンドル を きって ね。 ほし を あつめよう！' },
  lap: { fr: (k) => `Tour ${n(k)} !`, ja: (k) => `${n(k)} しゅうめ！` },
  lastLap: { fr: 'Dernier tour !', ja: 'さいご の いっしゅう！' },
  splash: { fr: ['Splash !', 'Oh, une flaque !'], ja: ['ばしゃっ！', 'みずたまり！'] },
  boost: { fr: ['Turbo !', 'Super vite !'], ja: ['ターボ！', 'はやい！'] },
  finish: { fr: 'Arrivée !', ja: 'ゴール！' },
  place: {
    fr: (p) => ['Bravo, tu es premier !', 'Bravo, tu es deuxième !', 'Bravo, tu es troisième !'][p],
    ja: (p) => ['やったね！ いちばん！', 'すごい！ にばん！', 'がんばった！ さんばん！'][p],
  },
  starsCaught: {
    fr: (k) => `Tu as attrapé ${n(k)} ${k > 1 ? 'étoiles' : 'étoile'} !`,
    ja: (k) => `ほし を ${n(k)} こ あつめた ね！`,
  },
  lapHud: { fr: (k) => `Tour ${n(k)} sur trois`, ja: (k) => `${n(k)} しゅうめ`, },
  kickIt: { fr: 'Glisse ton doigt sur le ballon pour tirer !', ja: 'ボール を ゆび で シュッ！ と けって ね！' },
  goal: { fr: (k) => `But ! Ça fait ${n(k)} !`, ja: (k) => `ゴール！ ${n(k)}！` },
  saved: { fr: ['Arrêté par le gardien !', 'Le gardien l’a attrapé !'], ja: ['キーパー が とめた！', 'おしい！ キーパー が キャッチ！'] },
  wide: { fr: ['Oh, à côté !', 'Presque !'], ja: ['あっ、はずれ！', 'おしい！'] },
  goalsTotal: { fr: (k) => `Tu as marqué ${n(k)} ${k > 1 ? 'buts' : 'but'} !`, ja: (k) => `ゴール ${n(k)} こ！ すごい！` },
  throwIt: { fr: 'Lance le ballon vers le panier !', ja: 'ボール を ゴール に なげて ね！' },
  basket: { fr: (k) => `Panier ! Ça fait ${n(k)} !`, ja: (k) => `はいった！ ${n(k)}！` },
  rim: { fr: ['Ouh, presque !', 'Encore !'], ja: ['おしい！', 'もう いっかい！'] },
  // choosing how to play, the team, the prizes
  pickGame: { fr: 'Comment veux-tu jouer ? Touche une image !', ja: 'どうやって あそぶ？ え を タッチ して ね！' },
  pickTeam: { fr: 'Choisis ton joueur, ton ballon et ton maillot. Puis touche la flèche !', ja: 'せんしゅ と ボール と ユニフォーム を えらんで、 やじるし を タッチ！' },
  go: { fr: 'On y va !', ja: 'いくよ！' },
  shirt: { fr: (c) => `Le maillot ${c} !`, ja: (c) => `${c} の ユニフォーム！` },
  giftAsk: { fr: 'Un cadeau pour toi ! Touche-le !', ja: 'プレゼント だよ！ タッチ して ね！' },
  gotBall: { fr: (w) => `Un nouveau ballon : ${w} !`, ja: (w) => `あたらしい ボール！ ${w}！` },
  gotShirt: { fr: (c) => `Un nouveau maillot ${c} !`, ja: (c) => `あたらしい ${c} の ユニフォーム！` },
  // football: you are the keeper
  keepIt: { fr: 'C’est toi le gardien ! Touche le côté où va le ballon pour plonger !', ja: 'こんど キーパー だよ！ ボール が くる ほう を タッチ して とめよう！' },
  stopped: { fr: (k) => `Arrêté ! Ça fait ${n(k)} !`, ja: (k) => `とめた！ ${n(k)}！` },
  letIn: { fr: ['Oh, il a marqué ! Pas grave !', 'Oups ! Encore une fois !'], ja: ['あっ、 はいっちゃった！ だいじょうぶ！', 'おっと！ もう いっかい！'] },
  savesTotal: { fr: (k) => (k ? `Tu as arrêté ${n(k)} ${k > 1 ? 'ballons' : 'ballon'} ! Super gardien !` : 'Bravo, super gardien !'), ja: (k) => (k ? `${n(k)} かい とめた ね！ すごい キーパー！` : 'がんばった ね、 すごい キーパー！') },
  // football: targets in the goal
  aimColor: { fr: (c) => `Tire sur la cible ${c} !`, ja: (c) => `${c} の まと を ねらって！` },
  aimAnimal: { fr: (w) => `Tire sur ${w} !`, ja: (w) => `${w} を ねらって！` },
  target: { fr: (c, w) => `La cible ${c}, avec ${w} !`, ja: (c, w) => `${c} の まと、 ${w}！` },
  // football: dribbling between the cones
  dribbleIt: { fr: 'Pousse le ballon avec ton doigt entre les plots, jusqu’au but !', ja: 'ゆび で ボール を おして、 コーン の あいだ を とおって ゴール まで！' },
  bigGoal: { fr: 'BUT ! Bravo !', ja: 'ゴール！ やったね！' },
  toGoal: { fr: 'Maintenant, dans le but !', ja: 'さあ、 ゴール へ！' },
  // football: two players
  duelIntro: { fr: 'À deux ! Un joueur tire en bas, l’autre garde le but en haut !', ja: 'ふたり で あそぼう！ ひとり シュート、 もう ひとり キーパー！' },
  yourTurn: { fr: (w) => `${w}, à toi de tirer !`, ja: (w) => `${w}、 シュート して！` },
  swap: { fr: 'On change de place !', ja: 'こうたい！' },
  duelEnd: { fr: (a, ka, b, kb) => `${a} : ${n(ka)} ! ${b} : ${n(kb)} ! Bravo à tous les deux !`, ja: (a, ka, b, kb) => `${a}、 ${n(ka)}！ ${b}、 ${n(kb)}！ ふたり とも すごい！` },
  // basketball modes
  multiAsk: { fr: 'Trois paniers ! Plus il est haut, plus il donne de points !', ja: 'ゴール が みっつ！ たかい ゴール ほど てんすう が おおい よ！' },
  points: { fr: (p, t) => `${n(p)} ${p > 1 ? 'points' : 'point'} ! Ça fait ${n(t)} !`, ja: (p, t) => `${n(p)} てん！ ぜんぶ で ${n(t)} てん！` },
  ptsWord: { fr: (p) => `${n(p)} ${p > 1 ? 'points' : 'point'}`, ja: (p) => `${n(p)} てん` },
  pointsTotal: { fr: (t) => `Bravo ! ${n(t)} points !`, ja: (t) => `やったね！ ${n(t)} てん！` },
  hippoAsk: { fr: 'L’hippopotame a faim ! Lance la nourriture dans sa bouche ouverte !', ja: 'かば さん、 おなか ぺこぺこ！ あいた くち に たべもの を なげて！' },
  yum: { fr: (w) => `Miam, ${w} !`, ja: (w) => `もぐもぐ、 ${w}！` },
  shut: { fr: ['Oups, sa bouche était fermée !', 'Boing, sur le nez !'], ja: ['あっ、 くち が しまってた！', 'ぽよん！ はな に あたった！'] },
  full: { fr: 'Il a le ventre plein ! Merci !', ja: 'おなか いっぱい！ ありがとう！' },
  movingAsk: { fr: 'L’oiseau promène le panier ! Lance au bon moment !', ja: 'とり が ゴール を はこんで いる よ！ タイミング を あわせて！' },
  nightAsk: { fr: 'C’est la nuit ! Chaque panier allume une étoile !', ja: 'よる だよ！ はいったら ほし が ひかる よ！' },
  starLit: { fr: (k) => (k > 1 ? `${n(k)} étoiles !` : 'Une étoile !'), ja: (k) => `ほし ${n(k)} こ！` },
  // funny surprises
  dogBall: { fr: 'Oh non ! Un chien a volé le ballon !', ja: 'あれれ？ いぬ が ボール を もっていった！' },
  dogBack: { fr: 'Merci le chien ! Ouaf ouaf !', ja: 'いぬ さん、 ありがとう！ わんわん！' },
  melon: { fr: 'Oh ! Le ballon est devenu une pastèque !', ja: 'わっ！ ボール が すいか に なった！' },
  splat: { fr: 'Splatch !', ja: 'べちゃっ！' },
  slip: { fr: 'Le gardien a glissé sur les fesses ! Boum !', ja: 'キーパー が すべって しりもち！ どすん！' },
  wind: { fr: 'Whoosh ! Du vent !', ja: 'びゅーん！ かぜ だ！' },
  hen: { fr: 'Une poule traverse le terrain ! Cot cot !', ja: 'にわとり が とおる よ！ コケコッコー！' },
  monkey: { fr: 'Un singe se balance au panier ! Hou hou !', ja: 'さる が ゴール で ぶらぶら！ うきき！' },
  boing: { fr: 'Boing, boing, boing !', ja: 'ぽよん、 ぽよん、 ぽよん！' },
};

/** sportsPhrase('lap', 2) — lists give a random variant. */
export function sportsPhrase(key, ...args) {
  const p = S[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}

/** The countdown words, in order. */
export const countdownWords = () => S.countdown[lang()];

// Things that say their name when touched.
export const sportsWords = {
  ball: { fr: 'le ballon', ja: 'ボール' },
  goal: { fr: 'le but', ja: 'ゴール' },
  keeper: { fr: 'le gardien de but', ja: 'ゴールキーパー' },
  hoop: { fr: 'le panier', ja: 'バスケット ゴール' },
  basketball: { fr: 'le ballon de basket', ja: 'バスケット ボール' },
  kart: { fr: 'le kart', ja: 'カート' },
  star: { fr: 'l’étoile', ja: 'ほし' },
  flag: { fr: 'le drapeau', ja: 'はた' },
  cone: { fr: 'le plot', ja: 'コーン' },
  bird: { fr: 'l’oiseau', ja: 'とり' },
  hippo: { fr: 'l’hippopotame', ja: 'かば' },
  moon: { fr: 'la lune', ja: 'おつきさま' },
};

// The ways to play, drawn as big pictures and named when touched.
export const footballModes = [
  { id: 'penalty', pic: '⚽🥅', name: { fr: 'Les tirs au but', ja: 'PK シュート' } },
  { id: 'keeper', pic: '🧤🥅', name: { fr: 'Le gardien, c’est toi !', ja: 'キーパー に なろう' } },
  { id: 'targets', pic: '🎯⚽', name: { fr: 'Les cibles', ja: 'まと あて' } },
  { id: 'dribble', pic: '⚽🔺', name: { fr: 'Le slalom', ja: 'ドリブル' } },
  { id: 'duel', pic: '👫⚽', name: { fr: 'À deux', ja: 'ふたり で' } },
];

export const basketballModes = [
  { id: 'classic', pic: '⛹️🏀', name: { fr: 'Le panier', ja: 'バスケット' } },
  { id: 'multi', pic: '1️⃣2️⃣3️⃣', name: { fr: 'Trois paniers', ja: 'みっつ の ゴール' } },
  { id: 'hippo', pic: '🦛🍎', name: { fr: 'L’hippopotame affamé', ja: 'はらぺこ かば' } },
  { id: 'moving', pic: '🐦🏀', name: { fr: 'Le panier qui vole', ja: 'とぶ ゴール' } },
  { id: 'night', pic: '🌙🏀', name: { fr: 'Le basket de nuit', ja: 'よる の バスケット' } },
];

// Colour words as adjectives: masculine (le maillot rouge) or feminine (la cible verte).
const FEM = { blue: 'bleue', green: 'verte', purple: 'violette', white: 'blanche' };
const bareFr = (s) => s.replace(/^(le |la |l’)/, '');
export const colorAdj = (c, fem = false) => (lang() === 'fr' ? (fem && FEM[c.id]) || bareFr(c.fr) : c.ja);
