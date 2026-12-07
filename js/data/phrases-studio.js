// Words and sentences of the painting studio, in each language.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';

/** Tool names: touching a tool says its name. */
export const toolWords = {
  brush: { fr: 'le pinceau', ja: 'ふで' },
  eraser: { fr: 'l’éponge', ja: 'けしゴム' },
  bucket: { fr: 'le pot de peinture', ja: 'ぬりつぶし バケツ' },
  shape: { fr: 'les formes', ja: 'かたち' },
  sticker: { fr: 'les autocollants', ja: 'シール' },
  scene: { fr: 'les décors', ja: 'はいけい' },
  undo: { fr: 'on revient en arrière', ja: 'もどす' },
  save: { fr: 'la photo du dessin', ja: 'え の しゃしん' },
  gallery: { fr: 'la galerie', ja: 'ギャラリー' },
};

/** Brush kinds (pictures in the brush drawer). */
export const brushKinds = [
  { id: 'plain', fr: 'le pinceau', ja: 'ふつう の ふで' },
  { id: 'glitter', fr: 'les paillettes', ja: 'キラキラ ペン' },
  { id: 'neon', fr: 'le néon qui brille', ja: 'ひかる ネオン ペン' },
];

/** The three brush sizes, thin to thick. */
export const sizeWords = [
  { fr: 'tout fin', ja: 'ほそい' },
  { fr: 'moyen', ja: 'ふつう' },
  { fr: 'très gros', ja: 'ふとい' },
];

const T = {
  clearAsk: { fr: 'On efface tout ? Touche la grande coche verte !', ja: 'ぜんぶ けす？ みどり の チェック を タッチ して ね！' },
  cleared: { fr: 'Une page toute blanche !', ja: 'まっしろ な かみ！' },
  keep: { fr: 'D’accord, on garde le dessin !', ja: 'じゃあ、 この え を のこそう！' },
  alreadyBlank: { fr: 'La page est déjà toute blanche !', ja: 'もう まっしろ だよ！' },
  saved: { fr: 'Clic ! Ton dessin est rangé dans la galerie.', ja: 'パシャ！ え を ギャラリー に しまった よ。' },
  emptySave: { fr: 'Dessine d’abord quelque chose !', ja: 'さき に なにか かいて ね！' },
  galleryEmpty: { fr: 'La galerie est vide. Dessine, puis touche l’appareil photo !', ja: 'ギャラリー が からっぽ。 かいたら、 カメラ を タッチ して ね！' },
  galleryOpen: { fr: 'Tes dessins ! Touche-en un pour le continuer.', ja: 'あなた の え だよ！ タッチ して、 つづき を かこう。' },
  loaded: { fr: 'Voilà ton dessin ! Tu peux continuer.', ja: 'あなた の え だよ！ つづき を かこう。' },
  bigger: { fr: 'Plus grand !', ja: 'おおきく！' },
  smaller: { fr: 'Plus petit !', ja: 'ちいさく！' },
  turn: { fr: 'Ça tourne !', ja: 'くるっ！' },
};

export function studioPhrase(key) {
  return T[key][lang()];
}
