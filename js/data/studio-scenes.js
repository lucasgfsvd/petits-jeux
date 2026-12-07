// Backgrounds for the studio page: scenes painted behind the drawing
// (icons/scenes/, drawn for this app) and colouring pages whose black lines
// stay on top while the child paints or fills under them (icons/coloring/,
// OpenMoji line art, CC BY-SA 4.0: see icons/stickers/CREDITS.md).

const scene = (id, fr, ja) => ({ id: `sc-${id}`, kind: 'scene', src: `icons/scenes/${id}.svg`, fr, ja });
const page = (id, fr, ja) => ({ id: `cp-${id}`, kind: 'lines', src: `icons/coloring/${id}.svg`, fr, ja });

export const BLANK = { id: 'blank', kind: 'blank', fr: 'la page blanche', ja: 'まっしろ な かみ' };

export const scenes = [
  BLANK,
  scene('meadow', 'la prairie', 'のはら'),
  scene('beach', 'la plage', 'うみ'),
  scene('night', 'la nuit étoilée', 'ほしぞら'),
  scene('stage', 'la scène de concert', 'コンサート の ステージ'),
  scene('game', 'le monde du jeu vidéo', 'ゲーム の せかい'),
  scene('snow', 'la neige', 'ゆき'),
];

export const coloringPages = [
  page('fish', 'le poisson', 'さかな'),
  page('house', 'la maison', 'おうち'),
  page('butterfly', 'le papillon', 'ちょうちょ'),
  page('castle', 'le château', 'おしろ'),
  page('flower', 'la fleur', 'はな'),
  page('elephant', 'l’éléphant', 'ぞう'),
  page('turtle', 'la tortue', 'かめ'),
  page('dolphin', 'le dauphin', 'イルカ'),
  page('doughnut', 'le beignet', 'ドーナツ'),
  page('strawberry', 'la fraise', 'いちご'),
  page('icecream', 'la glace', 'アイスクリーム'),
  page('balloon', 'le ballon', 'ふうせん'),
  page('star', 'l’étoile', 'ほし'),
  page('cake', 'le gâteau', 'ケーキ'),
  page('ladybug', 'la coccinelle', 'てんとうむし'),
  page('whale', 'la baleine', 'くじら'),
  page('penguin', 'le pingouin', 'ペンギン'),
  page('gift', 'le cadeau', 'プレゼント'),
];
