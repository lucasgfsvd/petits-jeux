// Big world: shopping at the market with a list — counting fruit and paying in euros.
import { T, W, prop, page, ask } from './kit.js';

const kid = (x, y, says, extra = {}) => prop('🧒', x, y, T('l’enfant', 'こども'), { says, ...extra });
const seller = (x, y, says, extra = {}) => prop('👨‍🌾', x, y, T('le marchand', 'やおや さん'), { says, size: 1.2, ...extra });

export default {
  id: 'market',
  cover: '🧺',
  title: T('Au marché', 'いちば で おかいもの'),
  pages: [
    page('home', T(
      'Ce matin, Papa donne une liste et un porte-monnaie. « Tu vas faire les courses au marché ! »',
      'あさ、パパ が メモ と おさいふ を くれました。 「いちば で おかいもの して きて ね！」',
    ), [kid(28, 62, T('Je suis prêt !', 'まかせて！'), { flip: true }),
      prop('👨', 62, 58, T('Papa', 'パパ'), { size: 1.2, says: T('Fais bien attention à la liste !', 'メモ を よく みて ね！') }),
      prop('📝', 45, 30, T('la liste', 'メモ'), { anim: 'shake' }),
      prop('👛', 82, 70, T('le porte-monnaie', 'おさいふ'), { anim: 'grow' })]),
    page('home', T(
      'Sur la liste, il y a : trois pommes, deux bananes et un melon. Trois, deux, un !',
      'メモ に かいて ある の：りんご みっつ、バナナ ふたつ、メロン ひとつ。 さん、に、いち！',
    ), [prop('🍎', 22, 50, T('trois pommes', 'りんご みっつ'), { says: T('Trois pommes !', 'りんご、みっつ！') }),
      prop('🍌', 50, 50, T('deux bananes', 'バナナ ふたつ'), { says: T('Deux bananes !', 'バナナ、ふたつ！') }),
      prop('🍈', 78, 50, T('un melon', 'メロン ひとつ'), { says: T('Un melon !', 'メロン、ひとつ！') }),
      prop('📝', 50, 18, T('la liste', 'メモ'), { size: 0.8 })]),
    page('market', T(
      'Voici le marché ! Il y a beaucoup de couleurs et beaucoup de monde. Ça sent bon les fruits !',
      'いちば に つきました！ いろ が いっぱい、ひと も いっぱい。 くだもの の いい におい！',
    ), [kid(18, 70, T('Que c’est joli !', 'きれい だ なあ！'), { flip: true }),
      prop('⛺', 50, 32, T('le stand', 'おみせ'), { size: 1.4 }),
      prop('🍓', 40, 66, T('la fraise', 'いちご'), { anim: 'hop' }),
      prop('🍇', 58, 66, T('le raisin', 'ぶどう')),
      prop('🍊', 76, 66, T('l’orange', 'オレンジ'), { anim: 'spin' })]),
    page('market', T(
      'Le marchand sourit. « Bonjour ! Qu’est-ce que tu veux ? » « Bonjour ! Je voudrais trois pommes, s’il vous plaît. »',
      'やおや さん が にっこり。 「いらっしゃい！ なに が ほしい？」 「りんご を みっつ ください！」',
    ), [kid(22, 68, T('Trois pommes, s’il vous plaît !', 'りんご を みっつ ください！'), { flip: true }),
      seller(70, 56, T('Bonjour ! Qu’est-ce que tu veux ?', 'いらっしゃい！ なに が ほしい？'), { enter: 'right' }),
      prop('🍎', 44, 38, T('la pomme', 'りんご'), { anim: 'hop' }),
      prop('🍏', 88, 30, T('la pomme verte', 'あおい りんご'), { size: 0.8 })]),
    page('market', T(
      'On compte les pommes ensemble : une, deux, trois ! Le marchand les met dans le panier.',
      'いっしょ に かぞえよう：いち、に、さん！ やおや さん が かご に いれて くれました。',
    ), [prop('🍎', 25, 40, T('une pomme', 'りんご ひとつ'), { says: T('Une !', 'いち！') }),
      prop('🍎', 45, 40, T('deux pommes', 'りんご ふたつ'), { says: T('Deux !', 'に！') }),
      prop('🍎', 65, 40, T('trois pommes', 'りんご みっつ'), { says: T('Trois !', 'さん！') }),
      prop('🧺', 45, 75, T('le panier', 'かご'), { size: 1.2, anim: 'shake' }),
      seller(85, 62, T('Bravo, tu sais compter !', 'かぞえる の、じょうず だ ね！'), { size: 1 })]),
    page('market', T(
      'Maintenant les bananes. Une, deux ! Et un gros melon tout rond. Le panier est lourd !',
      'つぎ、バナナ。 いち、に！ それから まるい メロン を ひとつ。 かご が おもい！',
    ), [prop('🍌', 22, 40, T('une banane', 'バナナ ひとつ'), { says: T('Une !', 'いち！') }),
      prop('🍌', 42, 40, T('deux bananes', 'バナナ ふたつ'), { says: T('Deux !', 'に！') }),
      prop('🍈', 66, 40, T('le melon', 'メロン'), { size: 1.3, anim: 'grow', says: T('Un gros melon !', 'おおきな メロン！') }),
      kid(45, 72, T('Ouf, c’est lourd !', 'ふう、おもい！'), { size: 0.9 }),
      prop('🧺', 70, 76, T('le panier', 'かご'), { anim: 'shake' })]),
    page('market', T(
      '« Combien ça coûte ? » « Cinq euros, s’il te plaît. » On donne deux pièces de deux euros et une pièce d’un euro.',
      '「いくら です か？」 「ご ユーロ だよ。」 に ユーロ を ふたつ と いち ユーロ を ひとつ わたします。',
    ), [seller(75, 56, T('Cinq euros, s’il te plaît.', 'ご ユーロ です。')),
      prop('🪙', 25, 48, T('deux euros', 'に ユーロ'), { says: T('Deux euros !', 'に ユーロ！'), anim: 'spin' }),
      prop('🪙', 42, 48, T('deux euros', 'に ユーロ'), { says: T('Deux et deux, quatre euros !', 'に と に で、よん ユーロ！'), anim: 'spin' }),
      prop('🪙', 58, 48, T('un euro', 'いち ユーロ'), { size: 0.8, says: T('Et un : cinq euros !', 'あと いち で、ご ユーロ！'), anim: 'spin' }),
      kid(24, 76, T('Voilà, cinq euros !', 'はい、ご ユーロ！'), { size: 0.9, flip: true })]),
    page('market', T(
      'Le marchand est content. « Merci ! Et voici une fraise, c’est un cadeau ! »',
      'やおや さん が にこにこ。 「ありがとう！ これ、いちご の おまけ だよ！」',
    ), [seller(68, 56, T('Merci beaucoup ! Une fraise pour toi !', 'ありがとう！ いちご を どうぞ！')),
      prop('🍓', 46, 40, T('la fraise', 'いちご'), { anim: 'grow', says: T('Une fraise en cadeau !', 'おまけ の いちご！') }),
      kid(24, 68, T('Merci, monsieur !', 'ありがとう ございます！'), { flip: true }),
      prop('🎁', 86, 76, T('le cadeau', 'プレゼント'), { size: 0.8, anim: 'shake' })]),
    page('home', T(
      'À la maison, on vide le panier. Trois pommes, deux bananes, un melon… et une fraise en plus !',
      'いえ に かえって、かご を あけます。 りんご みっつ、バナナ ふたつ、メロン ひとつ… いちご も！',
    ), [prop('🍎', 18, 50, T('les pommes', 'りんご'), { says: T('Trois pommes !', 'りんご、みっつ！') }),
      prop('🍌', 38, 50, T('les bananes', 'バナナ'), { says: T('Deux bananes !', 'バナナ、ふたつ！') }),
      prop('🍈', 58, 50, T('le melon', 'メロン'), { says: T('Un melon !', 'メロン、ひとつ！') }),
      prop('🍓', 76, 50, T('la fraise', 'いちご'), { says: T('Et une fraise en plus !', 'いちご も ひとつ！') }),
      prop('👨', 88, 76, T('Papa', 'パパ'), { says: T('Bravo, tu as tout trouvé !', 'すごい、ぜんぶ かえた ね！') })]),
    page('home', T(
      'Papa coupe les fruits pour faire une grande salade de fruits. On la mange tous ensemble. Miam !',
      'パパ が くだもの を きって、フルーツ サラダ を つくりました。 みんな で いただきます！',
    ), [prop('🥗', 50, 56, T('la salade de fruits', 'フルーツ サラダ'), { size: 1.5, anim: 'grow', says: T('Miam miam !', 'おいしい！') }),
      kid(20, 64, T('C’est moi qui ai fait les courses !', 'ぼく が かって きた んだ よ！'), { flip: true }),
      prop('👨', 80, 60, T('Papa', 'パパ'), { says: T('Merci, mon grand !', 'ありがとう、たすかった よ！') }),
      prop('🥄', 66, 80, T('la cuillère', 'スプーン'), { size: 0.7, anim: 'shake' })]),
  ],
  quiz: [
    ask(T('Combien de pommes sur la liste ?', 'りんご、いくつ かう の？'),
      [W('2️⃣', 'deux', 'ふたつ'), W('1️⃣', 'un', 'ひとつ'), W('3️⃣', 'trois', 'みっつ')], 2),
    ask(T('Qui vend les fruits au marché ?', 'いちば で くだもの を うって いる の、だれ？'),
      [W('👨‍🌾', 'le marchand', 'やおや さん'), W('👵', 'Mamie', 'おばあちゃん'), W('🧑‍✈️', 'le pilote', 'パイロット')], 0),
    ask(T('Quel fruit est un cadeau ?', 'おまけ の くだもの、どれ？'),
      [W('🍌', 'la banane', 'バナナ'), W('🍓', 'la fraise', 'いちご'), W('🍈', 'le melon', 'メロン')], 1),
  ],
};
