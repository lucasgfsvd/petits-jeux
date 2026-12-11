// Sentences for the magic words game (おねがい できるかな): the child's polite
// requests, the rude short ones (big world), and what papa or maman answers.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

/** Who sits at the table. */
export const PARENTS = {
  papa: { fr: 'papa', ja: 'パパ' },
  maman: { fr: 'maman', ja: 'ママ' },
};

// Each request: e — the picture on the bubble; gift — what flies over to the
// child; odd — the picture of the silly first answer; small — also in the
// 3-year-old's world (the simplest "may I have" ones).
// ask(w): the polite sentence (w = papa/maman); rude: the short bossy one;
// give: the kind answer; silly: a funny first answer, then the right one.
export const REQUESTS = [
  { id: 'milk', e: '🥛', gift: '🥛', odd: '🐱', small: true,
    ask: { fr: (w) => `Est-ce que je peux avoir du lait, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 ぎゅうにゅう を ください。` },
    rude: { fr: 'Du lait !', ja: 'ぎゅうにゅう！' },
    give: { fr: 'Voilà ton lait !', ja: 'はい、 ぎゅうにゅう どうぞ。' },
    silly: { fr: 'Du lait… pour le chat ? Non, pour toi !', ja: 'ぎゅうにゅう… ねこ に あげる？ ちがう ちがう、 きみ に！' } },
  { id: 'cookie', e: '🍪', gift: '🍪', odd: '🐶', small: true,
    ask: { fr: (w) => `Est-ce que je peux avoir un biscuit, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 クッキー を ひとつ ください。` },
    rude: { fr: 'Un biscuit !', ja: 'クッキー！' },
    give: { fr: 'Voilà ton biscuit !', ja: 'はい、 クッキー どうぞ。' },
    silly: { fr: 'Un biscuit… pour le chien ? Non, pour toi !', ja: 'クッキー… わんちゃん に あげる？ ちがう、 きみ に！' } },
  { id: 'apple', e: '🍎', gift: '🍎', odd: '🐴', small: true,
    ask: { fr: (w) => `Est-ce que je peux avoir une pomme, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 りんご を ください。` },
    rude: { fr: 'Une pomme !', ja: 'りんご！' },
    give: { fr: 'Voilà une belle pomme !', ja: 'はい、 りんご どうぞ。' },
    silly: { fr: 'Une pomme… pour le cheval ? Non, pour toi !', ja: 'りんご… おうま さん に？ ちがう、 きみ に！' } },
  { id: 'teddy', e: '🧸', gift: '🧸', odd: '😴', small: true,
    ask: { fr: (w) => `Tu peux me donner mon nounours, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 くまちゃん を とって くれる？` },
    rude: { fr: 'Mon nounours !', ja: 'くまちゃん！' },
    give: { fr: 'Voilà ton nounours ! Il te fait un bisou.', ja: 'はい、 くまちゃん。 ぎゅー って して ね。' },
    silly: { fr: 'Ton nounours… il fait dodo ? Allez, debout !', ja: 'くまちゃん… ねんね してる？ おきて おきて！' } },
  { id: 'hug', e: '🤗', gift: '❤️', odd: '🧊', small: true,
    ask: { fr: (w) => `Est-ce que je peux avoir un câlin, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 ぎゅって して くれる？` },
    rude: { fr: 'Un câlin !', ja: 'ぎゅー！' },
    give: { fr: 'Un gros câlin tout doux !', ja: 'ぎゅーっ！ だいすき だよ。' },
    silly: { fr: 'Un câlin… avec un glaçon ? Non, avec toi !', ja: 'ぎゅー… こおり と？ ちがう、 きみ と！' } },
  { id: 'story', e: '📖', gift: '📖', odd: '🌙', small: true,
    ask: { fr: (w) => `Tu peux me lire une histoire, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 えほん を よんで くれる？` },
    rude: { fr: 'Une histoire !', ja: 'えほん！' },
    give: { fr: 'Voilà un beau livre, on le lit ensemble !', ja: 'いっしょ に よもう ね。' },
    silly: { fr: 'Une histoire… pour la lune ? Non, pour toi !', ja: 'えほん… おつきさま に よむ？ ちがう、 きみ に！' } },
  { id: 'bath', e: '🛁', gift: '🦆', odd: '🐟', small: true,
    ask: { fr: (w) => `Est-ce que je peux prendre un bain, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 おふろ に はいっても いい？` },
    rude: { fr: 'Le bain !', ja: 'おふろ！' },
    give: { fr: 'Oui ! Et voilà le petit canard !', ja: 'いい よ！ アヒル さん も どうぞ。' },
    silly: { fr: 'Un bain… avec les poissons ? Non, avec le canard !', ja: 'おふろ… おさかな と？ ちがう、 アヒル さん と！' } },
  { id: 'water', e: '💧', gift: '💧', odd: '🌷',
    ask: { fr: (w) => `Je voudrais de l’eau, s’il te plaît, ${w}.`, ja: (w) => `${w}、 おみず を ください。` },
    rude: { fr: 'De l’eau !', ja: 'おみず！' },
    give: { fr: 'Voilà un grand verre d’eau !', ja: 'はい、 おみず どうぞ。' },
    silly: { fr: 'De l’eau… pour les fleurs ? Non, pour toi !', ja: 'おみず… おはな に あげる？ ちがう、 きみ に！' } },
  { id: 'banana', e: '🍌', gift: '🍌', odd: '🐵',
    ask: { fr: (w) => `Je voudrais une banane, s’il te plaît, ${w}.`, ja: (w) => `${w}、 バナナ が ほしいな。 おねがい します。` },
    rude: { fr: 'Une banane !', ja: 'バナナ！' },
    give: { fr: 'Voilà ta banane !', ja: 'はい、 バナナ どうぞ。' },
    silly: { fr: 'Une banane… pour le singe ? Non, pour toi !', ja: 'バナナ… おさる さん に？ ちがう、 きみ に！' } },
  { id: 'choc', e: '🍫', gift: '🍫', odd: '😋',
    ask: { fr: (w) => `Est-ce que je peux avoir un petit chocolat, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 チョコ を ひとつ もらっても いい？` },
    rude: { fr: 'Du chocolat !', ja: 'チョコ！' },
    give: { fr: 'Un petit carré, voilà !', ja: 'ひとつ だけ ね。 はい、 どうぞ。' },
    silly: { fr: 'Du chocolat… je le mange ? Mais non, c’est pour toi !', ja: 'チョコ… たべちゃおう かな？ うそ うそ、 きみ の だよ！' } },
  { id: 'outside', e: '⚽', gift: '⚽', odd: '☔',
    ask: { fr: (w) => `Est-ce que je peux jouer dehors, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 おそと で あそんでも いい？` },
    rude: { fr: 'Dehors !', ja: 'おそと！' },
    give: { fr: 'Oui ! Voilà ton ballon !', ja: 'いい よ！ ボール どうぞ。' },
    silly: { fr: 'Dehors… sous la pluie ? Non, au soleil !', ja: 'おそと… あめ の なか？ ちがう、 おひさま の した で！' } },
  { id: 'draw', e: '🎨', gift: '🖍️', odd: '🧱',
    ask: { fr: (w) => `Tu peux m’aider à dessiner, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 おえかき てつだって くれる？` },
    rude: { fr: 'Dessiner !', ja: 'おえかき！' },
    give: { fr: 'Voilà les crayons !', ja: 'はい、 クレヨン どうぞ。' },
    silly: { fr: 'Dessiner… sur le mur ? Non, sur le papier !', ja: 'おえかき… かべ に？ ちがう、 かみ に ね！' } },
  { id: 'shoes', e: '👟', gift: '👟', odd: '👂',
    ask: { fr: (w) => `Tu peux m’aider à mettre mes chaussures, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 くつ を はくの、 てつだって くれる？` },
    rude: { fr: 'Mes chaussures !', ja: 'くつ！' },
    give: { fr: 'Voilà tes chaussures !', ja: 'はい、 くつ どうぞ。' },
    silly: { fr: 'Tes chaussures… sur les oreilles ? Non, aux pieds !', ja: 'くつ… みみ に？ ちがう、 あし に はこう ね！' } },
  { id: 'balloon', e: '🎈', gift: '🎈', odd: '🏠',
    ask: { fr: (w) => `Tu peux gonfler mon ballon, s’il te plaît, ${w} ?`, ja: (w) => `${w}、 ふうせん を ふくらませて くれる？` },
    rude: { fr: 'Le ballon !', ja: 'ふうせん！' },
    give: { fr: 'Fffff… voilà ton ballon !', ja: 'ふーっ！ ふうせん どうぞ。' },
    silly: { fr: 'Un ballon… gros comme la maison ? Non, comme ça !', ja: 'ふうせん… おうち くらい おおきく？ ちがう、 これくらい！' } },
];

const A = {
  // first instructions: one action, at most 45 characters in French
  askNice: { fr: (w) => `Demande gentiment à ${w} !`, ja: (w) => `${w} に おねがい して みよう！` },
  askMagic: { fr: () => 'Demande avec le mot magique !', ja: () => 'まほう の ことば で おねがい しよう！' },
  askWhich: { fr: (w) => `Que veux-tu demander à ${w} ?`, ja: (w) => `${w} に なに を おねがい する？` },
  sayThanks: { fr: (w) => `Dis merci à ${w} !`, ja: () => 'ありがとう って いおう！' },
  // the parent
  yes: { fr: ['Bien sûr, mon cœur !', 'Oui, mon trésor !', 'Avec plaisir !', 'Mais oui !'], ja: ['もちろん！', 'いい よ！', 'よろこんで！', 'うん、 いい よ！'] },
  magicWord: { fr: ['Hmm… Et le mot magique ?', 'Hmm… Il manque le mot magique !'], ja: ['うーん… まほう の ことば、 なにかな？', 'あれれ？ まほう の ことば が ない よ？'] },
  magicFound: { fr: ['Ah ! Le mot magique !', 'Voilà, c’est magique !'], ja: ['あっ！ まほう の ことば！', 'じょうず に いえた ね！'] },
  welcome: { fr: ['De rien, mon cœur !', 'De rien ! Quel joli merci !', 'Avec plaisir, mon trésor !'], ja: ['どういたしまして！', 'どういたしまして！ やさしい ね。', 'どういたしまして！ うれしい な。'] },
  giggle: { fr: ['Hi hi hi !', 'Coucou !', 'Ho ho !'], ja: ['えへへ！', 'やっほー！', 'うふふ！'] },
  sneeze: { fr: ['Atchoum !'], ja: ['はっくしょん！'] },
  // the child
  thanks: { fr: (w) => `Merci ${w} !`, ja: (w) => `${w}、 ありがとう！` },
  thanksLabel: { fr: () => 'Merci !', ja: () => 'ありがとう！' },
};

const pick = (p, args) => (typeof p === 'function' ? p(...args) : Array.isArray(p) ? pickOne(p) : p);

/** A sentence of this game: askPhrase('askNice', 'papa'). */
export const askPhrase = (key, ...args) => pick(A[key][lang()], args);

/** A request's sentence: reqPhrase(req, 'ask', 'papa'). */
export const reqPhrase = (req, key, ...args) => pick(req[key][lang()], args);
