// Car town missions, in each language. start = the call for help (heard
// first: one action, at most 45 characters in French), picked = after the
// first stop (when the vehicle carries someone on), done = thanks at the end.
// Japanese avoids the particle は.
import { lang } from '../core/i18n.js';

const P = {
  fire: {
    start: { fr: 'Au feu ! Vite, le camion de pompiers !', ja: 'かじ だ！ はやく、しょうぼうしゃ！' },
    done: { fr: 'Le feu est éteint. Merci les pompiers !', ja: 'ひ が きえた！ ありがとう、しょうぼうしゃ！' },
  },
  thief: {
    start: { fr: 'Au voleur ! Vite, la voiture de police !', ja: 'どろぼう だ！ パトカー で つかまえて！' },
    picked: { fr: 'Attrapé ! Emmène-le au commissariat.', ja: 'つかまえた！ けいさつしょ へ つれて いこう。' },
    done: { fr: 'Bravo la police ! La ville est tranquille.', ja: 'パトカー、ありがとう！ まち が あんしん だ ね。' },
  },
  hurt: {
    start: { fr: 'Aïe, un bobo ! Vite, l’ambulance !', ja: 'いたい！ きゅうきゅうしゃ、きて！' },
    picked: { fr: 'Vite, à l’hôpital !', ja: 'びょういん へ いそいで！' },
    done: { fr: 'À l’hôpital, le docteur va le soigner. Merci l’ambulance !', ja: 'びょういん に ついた！ おいしゃさん が なおして くれる よ。' },
  },
  breakdown: {
    start: { fr: 'Une voiture en panne ! Vite, la dépanneuse !', ja: 'くるま が こしょう！ レッカーしゃ、きて！' },
    picked: { fr: 'On l’emmène au garage !', ja: 'しゅうりこうじょう へ いこう！' },
    done: { fr: 'Le garage va la réparer. Merci la dépanneuse !', ja: 'しゅうり して もらえる ね。 ありがとう、レッカーしゃ！' },
  },
  trash: {
    start: { fr: 'Ça déborde ! Vite, le camion poubelle !', ja: 'ごみ が いっぱい！ ごみしゅうしゅうしゃ、きて！' },
    done: { fr: 'Tout est propre. Merci le camion poubelle !', ja: 'きれい に なった！ ありがとう！' },
  },
  school: {
    start: { fr: 'Va chercher les enfants en bus scolaire !', ja: 'スクールバス で こども たち を むかえ に いこう！' },
    picked: { fr: 'Tout le monde monte ! En route pour l’école !', ja: 'みんな のった！ がっこう へ しゅっぱつ！' },
    done: { fr: 'Arrivés à l’école ! Bonne journée !', ja: 'がっこう に ついた！ いって らっしゃい！' },
  },
  letters: {
    start: { fr: 'Prends la camionnette de la poste !', ja: 'ゆうびんしゃ で てがみ を あつめよう！' },
    picked: { fr: 'Les lettres sont dedans. À la poste !', ja: 'てがみ を のせた！ ゆうびんきょく へ！' },
    done: { fr: 'Les lettres vont partir. Merci !', ja: 'てがみ が とどく よ。 ありがとう！' },
  },
  harbour: {
    start: { fr: 'Une dame attend ! Va la chercher en bateau.', ja: 'みなと で ひと が まって いる よ。 ふね で いこう！' },
    done: { fr: 'Tout le monde à bord ! Merci le bateau !', ja: 'ふね に のった！ ありがとう！' },
  },
  taxi: {
    start: { fr: 'Un papi part en voyage. Vite, le taxi !', ja: 'おじいさん が りょこう に いく よ。 タクシー、きて！' },
    picked: { fr: 'Il monte ! Emmène-le au port.', ja: 'のった！ みなと へ いこう。' },
    done: { fr: 'Bon voyage ! Merci le taxi !', ja: 'いって らっしゃい！ ありがとう、タクシー！' },
  },
  parcel: {
    start: { fr: 'Un colis à la poste ! Prends le camion.', ja: 'ゆうびんきょく に にもつ が ある よ。 トラック で いこう！' },
    picked: { fr: 'Le colis est chargé. À la maison !', ja: 'にもつ を のせた！ おうち へ とどけよう。' },
    done: { fr: 'Le colis est livré. Merci le camion !', ja: 'にもつ が とどいた！ ありがとう、トラック！' },
  },
  carrots: {
    start: { fr: 'Des carottes ! Vite, le tracteur !', ja: 'にんじん が とれた よ！ トラクター、きて！' },
    picked: { fr: 'Les carottes sont dedans. Au magasin !', ja: 'にんじん を のせた！ おみせ へ はこぼう。' },
    done: { fr: 'Des carottes au magasin. Miam, merci !', ja: 'おみせ に にんじん が ならんだ！ ありがとう！' },
  },
  pizza: {
    start: { fr: 'Une pizza à livrer ! Prends le scooter.', ja: 'ピザ を とどけよう！ スクーター で いこう！' },
    picked: { fr: 'La pizza est chaude. À la maison !', ja: 'あつあつ の ピザ！ おうち へ いそごう。' },
    done: { fr: 'Pizza livrée ! Miam, merci le scooter !', ja: 'ピザ が とどいた！ ありがとう、スクーター！' },
  },
  swimmer: {
    start: { fr: 'Au secours dans l’eau ! Vite, le hors-bord !', ja: 'たすけて！ モーターボート、いそいで！' },
    picked: { fr: 'Il est à bord. Ramène-le au port !', ja: 'ボート に のった！ みなと へ もどろう。' },
    done: { fr: 'Sauvé ! Merci le hors-bord !', ja: 'たすかった！ ありがとう、モーターボート！' },
  },
  kitten: {
    start: { fr: 'Un chat dans l’arbre ! Vite, l’hélicoptère !', ja: 'ねこ が き から おりられない！ ヘリコプター、きて！' },
    picked: { fr: 'Le chat est sauvé ! Ramène-le à la maison.', ja: 'ねこ を たすけた！ おうち へ かえろう。' },
    done: { fr: 'Le chat est rentré. Merci l’hélicoptère !', ja: 'ねこ が おうち に かえった！ ありがとう！' },
  },
  busride: {
    start: { fr: 'Des gens attendent ! Vite, le bus !', ja: 'バスてい で みんな が まって いる よ。 バス、きて！' },
    picked: { fr: 'Tout le monde monte ! Au magasin !', ja: 'みんな のった！ おみせ へ しゅっぱつ！' },
    done: { fr: 'Terminus ! Tout le monde descend.', ja: 'ついた よ！ みんな おりて ね。' },
  },
  wheels: {
    start: { fr: 'Des roues au port ! Vite, le poids lourd !', ja: 'みなと に タイヤ が ついた よ！ おおきな トラック、きて！' },
    picked: { fr: 'Chargées ! Au garage !', ja: 'タイヤ を のせた！ しゅうりこうじょう へ！' },
    done: { fr: 'Le garage a ses roues. Merci !', ja: 'タイヤ が とどいた！ ありがとう！' },
  },
  sick: {
    start: { fr: 'Un enfant est malade ! Vite, l’ambulance !', ja: 'こども が ねつ を だした よ！ きゅうきゅうしゃ、きて！' },
    picked: { fr: 'Vite, à l’hôpital !', ja: 'びょういん へ いそいで！' },
    done: { fr: 'Le docteur le soigne. Bonne nuit !', ja: 'おいしゃさん が みて くれる よ。 おやすみ！' },
  },
  star: {
    start: { fr: 'Une étoile brille ! Va la voir en fusée.', ja: 'ほし が ひかって いる よ！ ロケット で いこう！' },
    done: { fr: 'Bravo la fusée ! Bonne nuit, l’étoile !', ja: 'ロケット が ほし に ついた！ おやすみ、ほしさん！' },
  },
};

const wrong = {
  fr: (w, right) => `Oh, c’est ${w} ! Il nous faut ${right} !`,
  ja: (w, right) => `${w} だね。 ${right} が ひつよう だ よ！`,
};

// The day and the night, said when the corner button switches them.
const TIME = {
  day: { fr: 'Bonjour ! C’est le jour.', ja: 'おはよう！ あさ だ よ。' },
  night: { fr: 'Bonne nuit ! C’est la nuit.', ja: 'よる だ よ。 おほしさま が でた ね。' },
};

/** missionLine('fire', 'start') */
export const missionLine = (id, step) => P[id][step][lang()];
/** "Oh, c'est le taxi ! Il nous faut le camion de pompiers !" */
export const wrongVehicle = (w, right) => wrong[lang()](w, right);
/** timeLine('night') */
export const timeLine = (id) => TIME[id][lang()];
