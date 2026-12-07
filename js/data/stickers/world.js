// Sticker sheets: dinosaurs, space, sea, nature & flowers.
import { sea as seaAnimals } from '../words-living.js';

const S = (e, fr, ja) => ({ id: `st-${e}`, e, fr, ja });

export const dinos = [
  S('🦖', 'le tyrannosaure', 'ティラノサウルス'),
  S('🦕', 'le diplodocus', 'ディプロドクス'),
  S('🐉', 'le dragon', 'ドラゴン'),
  S('🐲', 'la tête de dragon', 'りゅう'),
  S('🦎', 'le lézard', 'とかげ'),
  S('🐊', 'le crocodile', 'わに'),
  S('🥚', 'l’œuf de dinosaure', 'きょうりゅう の たまご'),
  S('🌋', 'le volcan', 'かざん'),
  S('🦴', 'l’os', 'ほね'),
  S('🌿', 'la fougère', 'しだ'),
  S('🪨', 'le rocher', 'いわ'),
  S('🐢', 'la tortue', 'かめ'),
];

export const space = [
  S('🚀', 'la fusée', 'ロケット'),
  S('🌍', 'la Terre', 'ちきゅう'),
  S('🌙', 'la lune', 'つき'),
  S('☀️', 'le soleil', 'たいよう'),
  S('⭐', 'l’étoile', 'ほし'),
  S('☄️', 'la comète', 'すいせい'),
  S('🪐', 'Saturne', 'どせい'),
  S('🧑‍🚀', 'l’astronaute', 'うちゅうひこうし'),
  S('👽', 'l’extraterrestre', 'うちゅうじん'),
  S('🛸', 'la soucoupe volante', 'ユーフォー'),
  S('🛰️', 'le satellite', 'じんこうえいせい'),
  S('🔭', 'le télescope', 'ぼうえんきょう'),
  S('🌌', 'la galaxie', 'ぎんが'),
  S('🌠', 'l’étoile filante', 'ながれぼし'),
];

export const sea = [
  ...seaAnimals,
  S('🪸', 'le corail', 'サンゴ'),
  S('🐡', 'le poisson-globe', 'ふぐ'),
  S('🦞', 'le homard', 'ロブスター'),
  S('🦑', 'le calmar', 'いか'),
  S('⚓', 'l’ancre', 'いかり'),
  S('🏝️', 'l’île', 'しま'),
  S('🌊', 'la vague', 'なみ'),
  S('🧜', 'la sirène', 'にんぎょ'),
  S('🚢', 'le paquebot', 'おおきな ふね'),
];

export const nature = [
  S('🌷', 'la tulipe', 'チューリップ'),
  S('🌹', 'la rose', 'ばら'),
  S('🌻', 'le tournesol', 'ひまわり'),
  S('🌸', 'la fleur de cerisier', 'さくら'),
  S('🌼', 'la pâquerette', 'デイジー'),
  S('🌺', 'l’hibiscus', 'ハイビスカス'),
  S('🍄', 'le champignon', 'きのこ'),
  S('🌳', 'l’arbre', 'き'),
  S('🌲', 'le sapin', 'もみの き'),
  S('🌴', 'le palmier', 'ヤシ の き'),
  S('🌵', 'le cactus', 'サボテン'),
  S('🍀', 'le trèfle', 'よつば'),
  S('🍁', 'la feuille d’érable', 'もみじ'),
  S('🍂', 'les feuilles mortes', 'おちば'),
  S('🪷', 'le lotus', 'はす'),
  S('🌾', 'le blé', 'むぎ'),
  S('🐝', 'l’abeille', 'はち'),
  S('🦋', 'le papillon', 'ちょうちょ'),
];
