// Sentences around the stories (shelf, quiz, the end), in each language.
import { lang } from '../core/i18n.js';

const S = {
  pickStory: { fr: 'Choisis une histoire !', ja: 'おはなし を えらんで ね！' },
  quizTime: { fr: 'Petite question !', ja: 'クイズ だよ！' },
  resume: { fr: 'On reprend l’histoire où on s’était arrêté ?', ja: 'このまえ の つづき から よむ？' },
  goOn: { fr: 'On continue !', ja: 'つづき を よもう！' },
  fromStart: { fr: 'On recommence depuis le début !', ja: 'はじめ から よもう！' },
  theEnd: { fr: 'Fin ! Bravo, tu as écouté toute l’histoire !', ja: 'おしまい！ さいご まで きけた ね！' },
};

export const storyPhrase = (key) => S[key][lang()];

// Said when a chapter starts: "Chapitre 2 : Les remèdes."
export const chapterLine = (n, title) => (lang() === 'ja' ? `だい ${n} しょう。 ${title}。` : `Chapitre ${n} : ${title}.`);
