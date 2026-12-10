// Sentences of "Mon voyage en avion" (mechanics/flytrip.js), in each language.
// Places come from data/flytrip-places.js (name, to, hello).
// Japanese avoids the particle は (the iPad voice may read it "ha"); the
// greeting こんにちは is a word on its own.
import { lang } from '../core/i18n.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pick = (v) => (Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v);

const S = {
  // small world: the destination picture is the button
  askSmall: { fr: (p) => `Touche ${p.name.fr} pour décoller !`, ja: (p) => `${p.name.ja} を タッチ して しゅっぱつ！` },
  // big world: two destinations, go to the one named
  askBig: { fr: (p) => `Va ${p.to} !`, ja: (p) => `${p.name.ja} に いこう！` },
  notThis: { fr: (p) => `Ça, c’est ${p.name.fr} !`, ja: (p) => `それ、${p.name.ja} だよ！` },
  // big world: fly the plane along the dotted line
  fly: { fr: 'Pilote l’avion jusque-là !', ja: 'ひこうき を うごかして ね！' },
  takeoff: { fr: ['Décollage ! Vroum !', 'C’est parti !', 'On s’envole !'], ja: ['しゅっぱつ！ ぶーん！', 'とぶ よー！', 'いって きまーす！'] },
  loop: { fr: ['Youpi, un looping !', 'Hop, un looping !'], ja: ['わーい、ちゅうがえり！', 'くるりん！'] },
  landed: { fr: (p) => `On est arrivés ${p.to} !`, ja: (p) => `${p.name.ja} に ついた よ！` },
  // the host who welcomes the plane says hello in its own words
  host: { fr: (p) => (p.hello ? `${p.hello.fr} !` : 'Brrr ! Coucou !'), ja: (p) => (p.hello ? `${p.hello.ja}！` : 'ぶるぶる！ やっほー！') },
  // big world: three things to discover on arrival
  discover: { fr: 'Touche pour découvrir !', ja: 'タッチ して みよう！' },
  hello: {
    fr: (p) => `${cap(p.to)}, on dit : ${p.hello.fr} !`,
    ja: (p) => `${p.name.ja} の あいさつ、${p.hello.ja}！`,
  },
  cold: { fr: 'Brrr ! Il fait très froid ici !', ja: 'さむい！ ぶるぶる！' },
  // things on the way (big world)
  cloud: { fr: ['Pouf, dans le nuage !', 'Tout blanc, le nuage !'], ja: ['くも の なか！ ふわふわ！', 'まっしろ！'] },
  storm: { fr: ['Oh, l’orage ! Ça secoue !', 'Boum, boum ! Ça secoue !'], ja: ['かみなり！ ゆれる よ！', 'ごろごろ！ がたがた！'] },
  birds: { fr: ['Cui-cui ! Les oiseaux disent bonjour !', 'Coucou les oiseaux !'], ja: ['ピヨピヨ！ とり さん だ！', 'とり さん、やっほー！'] },
  balloon: { fr: ['Glouglou, le plein ! Merci !', 'Le plein d’essence !'], ja: ['ごくごく、まんたん！', 'ガソリン まんたん！ ありがとう！'] },
  // arriving at night: the pilot fox yawns
  yawn: { fr: ['Aaah… ici, c’est la nuit !', 'Ouah… j’ai sommeil !'], ja: ['ふわぁ… ここ、よる だ！', 'ふわぁ… ねむい！'] },
  stamp: { fr: ['Un tampon dans le passeport !', 'Tampon !'], ja: ['パスポート に スタンプ！', 'ぺたん！'] },
  passport: { fr: (n) => `Mon passeport : ${n} tampons !`, ja: (n) => `パスポート、スタンプ ${n}こ！` },
};

/** ftPhrase('askBig', place) — lists give a random variant. */
export function ftPhrase(key, arg) {
  const v = pick(S[key][lang()]);
  return typeof v === 'function' ? v(arg) : v;
}
