// Sentences around the stories (shelf, quiz, the end), in each language.
import { lang } from '../core/i18n.js';

const S = {
  pickStory: { fr: 'Choisis une histoire !', ja: 'おはなし を えらんで ね！' },
  quizTime: { fr: 'Petite question !', ja: 'クイズ だよ！' },
  theEnd: { fr: 'Fin ! Bravo, tu as écouté toute l’histoire !', ja: 'おしまい！ さいご まで きけた ね！' },
};

export const storyPhrase = (key) => S[key][lang()];
