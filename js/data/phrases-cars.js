// Car town missions, in each language. start = the call for help,
// picked = after the first stop (when the vehicle carries someone on),
// done = thanks at the end. Japanese avoids the particle は.
import { lang } from '../core/i18n.js';

const P = {
  fire: {
    start: { fr: 'Au feu ! Une maison brûle ! Vite, le camion de pompiers !', ja: 'かじ だ！ いえ が もえて いる よ！ はやく、しょうぼうしゃ！' },
    done: { fr: 'Le feu est éteint. Merci les pompiers !', ja: 'ひ が きえた！ ありがとう、しょうぼうしゃ！' },
  },
  thief: {
    start: { fr: 'Au voleur ! Attrape-le avec la voiture de police !', ja: 'どろぼう だ！ パトカー で つかまえて！' },
    picked: { fr: 'Attrapé ! Emmène-le au commissariat.', ja: 'つかまえた！ けいさつしょ へ つれて いこう。' },
    done: { fr: 'Bravo la police ! La ville est tranquille.', ja: 'パトカー、ありがとう！ まち が あんしん だ ね。' },
  },
  hurt: {
    start: { fr: 'Aïe ! Quelqu’un s’est fait mal. Vite, l’ambulance !', ja: 'いたい！ けが を した ひと が いる よ。 きゅうきゅうしゃ、きて！' },
    picked: { fr: 'Vite, à l’hôpital !', ja: 'びょういん へ いそいで！' },
    done: { fr: 'À l’hôpital, le docteur va le soigner. Merci l’ambulance !', ja: 'びょういん に ついた！ おいしゃさん が なおして くれる よ。' },
  },
  breakdown: {
    start: { fr: 'Oh non, une voiture est en panne ! Il faut la dépanneuse.', ja: 'くるま が こしょう しちゃった！ レッカーしゃ を よんで！' },
    picked: { fr: 'On l’emmène au garage !', ja: 'しゅうりこうじょう へ いこう！' },
    done: { fr: 'Le garage va la réparer. Merci la dépanneuse !', ja: 'しゅうり して もらえる ね。 ありがとう、レッカーしゃ！' },
  },
  trash: {
    start: { fr: 'Les poubelles sont pleines ! Appelle le camion poubelle.', ja: 'ごみ が いっぱい！ ごみしゅうしゅうしゃ を よんで！' },
    done: { fr: 'Tout est propre. Merci le camion poubelle !', ja: 'きれい に なった！ ありがとう！' },
  },
  school: {
    start: { fr: 'Les enfants attendent à l’arrêt. Le bus scolaire, vite !', ja: 'こども たち が バスてい で まって いる よ。 スクールバス、きて！' },
    picked: { fr: 'Tout le monde monte ! En route pour l’école !', ja: 'みんな のった！ がっこう へ しゅっぱつ！' },
    done: { fr: 'Arrivés à l’école ! Bonne journée !', ja: 'がっこう に ついた！ いって らっしゃい！' },
  },
  letters: {
    start: { fr: 'Il y a des lettres à poster. Prends la camionnette de la poste !', ja: 'てがみ が ある よ。 ゆうびんしゃ で はこぼう！' },
    picked: { fr: 'Les lettres sont dedans. À la poste !', ja: 'てがみ を のせた！ ゆうびんきょく へ！' },
    done: { fr: 'Les lettres vont partir. Merci !', ja: 'てがみ が とどく よ。 ありがとう！' },
  },
  harbour: {
    start: { fr: 'Une dame attend au port. Le bateau va la chercher !', ja: 'みなと で ひと が まって いる よ。 ふね で むかえ に いこう！' },
    done: { fr: 'Tout le monde à bord ! Merci le bateau !', ja: 'ふね に のった！ ありがとう！' },
  },
};

const wrong = {
  fr: (w, right) => `Oh, c’est ${w} ! Il nous faut ${right} !`,
  ja: (w, right) => `${w} だね。 ${right} が ひつよう だ よ！`,
};

/** missionLine('fire', 'start') */
export const missionLine = (id, step) => P[id][step][lang()];
/** "Oh, c'est le taxi ! Il nous faut le camion de pompiers !" */
export const wrongVehicle = (w, right) => wrong[lang()](w, right);
