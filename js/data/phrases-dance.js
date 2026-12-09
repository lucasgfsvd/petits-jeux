// Sentences for the dance game, in each language.
// The dancer faces the child like a mirror: "droite" / みぎ is the RIGHT SIDE
// OF THE SCREEN (the child's right), never the puppet's own right.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';

const D = {
  pickDancer: { fr: 'Choisis ton danseur !', ja: 'ダンサー を えらんで ね！' },
  letsDance: { fr: 'On danse ! Écoute bien, et appuie sur la bonne image !', ja: 'おどろう！ よく きいて、おなじ え を おして ね！' },
  letsDanceBig: {
    fr: 'On danse ! Appuie sur les images, ou touche ses mains et ses genoux !',
    ja: 'おどろう！ え を おしたり、て や ひざ を さわったり して ね！',
  },
  roundEnd: { fr: 'Quelle belle danse ! Bravo !', ja: 'すてき な ダンス！ すごい！' },
  changeDancer: { fr: 'Un autre danseur ?', ja: 'ほか の ダンサー？' },
  // instructions
  handRUp: { fr: 'Lève la main droite !', ja: 'みぎて を あげて！' },
  handLUp: { fr: 'Lève la main gauche !', ja: 'ひだりて を あげて！' },
  handRDown: { fr: 'Baisse la main droite !', ja: 'みぎて を さげて！' },
  handLDown: { fr: 'Baisse la main gauche !', ja: 'ひだりて を さげて！' },
  bothUp: { fr: 'Les deux mains en l’air !', ja: 'りょうて を あげて！' },
  kneeL: { fr: 'Lève le genou gauche !', ja: 'ひだり の ひざ を あげて！' },
  kneeR: { fr: 'Lève le genou droit !', ja: 'みぎ の ひざ を あげて！' },
  goRight: { fr: 'Va à droite !', ja: 'みぎ へ いこう！' },
  goLeft: { fr: 'Va à gauche !', ja: 'ひだり へ いこう！' },
  duck: { fr: 'Accroupis-toi !', ja: 'しゃがんで！' },
  jump: { fr: 'Saute !', ja: 'ジャンプ！' },
  spin: { fr: 'Tourne !', ja: 'くるっと まわって！' },
  clap: { fr: 'Tape dans tes mains !', ja: 'て を たたいて！' },
  wave: { fr: 'Fais coucou avec la main !', ja: 'て を ふって！' },
  comboRupLdown: { fr: 'Main droite en haut, main gauche en bas !', ja: 'みぎて うえ、ひだりて した！' },
  comboLupKneeR: { fr: 'Lève la main gauche et le genou droit !', ja: 'ひだりて と みぎ の ひざ を あげて！' },
  // a move the child did instead (named, then the direction is said again)
  did_bothUp: { fr: 'Ça, c’est les mains en l’air !', ja: 'それ、ばんざい だね！' },
  did_jump: { fr: 'Ça, c’est sauter !', ja: 'それ、ジャンプ だね！' },
  did_duck: { fr: 'Ça, c’est s’accroupir !', ja: 'それ、しゃがむ だね！' },
  did_spin: { fr: 'Ça, c’est tourner !', ja: 'それ、くるっと まわる だね！' },
  did_clap: { fr: 'Ça, c’est taper dans les mains !', ja: 'それ、て を たたく だね！' },
  did_wave: { fr: 'Ça, c’est faire coucou !', ja: 'それ、て を ふる だね！' },
  did_goLeft: { fr: 'Ça, c’est à gauche !', ja: 'それ、ひだり だね！' },
  did_goRight: { fr: 'Ça, c’est à droite !', ja: 'それ、みぎ だね！' },
  // body parts (said when touched)
  partHandR: { fr: 'la main droite', ja: 'みぎて' },
  partHandL: { fr: 'la main gauche', ja: 'ひだりて' },
  partKneeR: { fr: 'le genou droit', ja: 'みぎ の ひざ' },
  partKneeL: { fr: 'le genou gauche', ja: 'ひだり の ひざ' },
};

export const dancePhrase = (key) => D[key][lang()];
