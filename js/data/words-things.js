// Everyday things: vehicles, clothes, body, house, music, jobs.
const T = (id, e, fr, ja) => ({ id, e, fr, ja });

export const vehicles = [
  T('car', '🚗', 'la voiture', 'くるま'),
  T('bus', '🚌', 'le bus', 'バス'),
  T('train', '🚆', 'le train', 'でんしゃ'),
  T('plane', '✈️', 'l’avion', 'ひこうき'),
  T('boat', '⛵', 'le bateau', 'ふね'),
  T('bike', '🚲', 'le vélo', 'じてんしゃ'),
  T('motorbike', '🏍️', 'la moto', 'バイク'),
  T('truck', '🚚', 'le camion', 'トラック'),
  T('helicopter', '🚁', 'l’hélicoptère', 'ヘリコプター'),
  T('rocket', '🚀', 'la fusée', 'ロケット'),
  T('tractor', '🚜', 'le tracteur', 'トラクター'),
  T('firetruck', '🚒', 'le camion de pompiers', 'しょうぼうしゃ'),
  T('ambulance', '🚑', 'l’ambulance', 'きゅうきゅうしゃ'),
  T('police', '🚓', 'la voiture de police', 'パトカー'),
  T('taxi', '🚕', 'le taxi', 'タクシー'),
  T('scooter', '🛴', 'la trottinette', 'キックボード'),
];

export const clothes = [
  T('tshirt', '👕', 'le tee-shirt', 'Tシャツ'),
  T('trousers', '👖', 'le pantalon', 'ズボン'),
  T('dress', '👗', 'la robe', 'ワンピース'),
  T('shoe', '👟', 'la chaussure', 'くつ'),
  T('hat', '👒', 'le chapeau', 'ぼうし'),
  T('socks', '🧦', 'les chaussettes', 'くつした'),
  T('coat', '🧥', 'le manteau', 'コート'),
  T('scarf', '🧣', 'l’écharpe', 'マフラー'),
  T('gloves', '🧤', 'les gants', 'てぶくろ'),
  T('glasses', '👓', 'les lunettes', 'めがね'),
  T('backpack', '🎒', 'le sac à dos', 'リュック'),
  T('boots', '👢', 'les bottes', 'ながぐつ'),
];

export const body = [
  T('eye', '👁️', 'l’œil', 'め'),
  T('nose', '👃', 'le nez', 'はな'),
  T('ear', '👂', 'l’oreille', 'みみ'),
  T('mouth', '👄', 'la bouche', 'くち'),
  T('hand', '✋', 'la main', 'て'),
  T('foot', '🦶', 'le pied', 'あし'),
  T('tooth', '🦷', 'la dent', 'は'),
  T('arm', '💪', 'le bras', 'うで'),
  T('tongue', '👅', 'la langue', 'した'),
];

export const house = [
  T('bed', '🛏️', 'le lit', 'ベッド'),
  T('chair', '🪑', 'la chaise', 'いす'),
  T('door', '🚪', 'la porte', 'ドア'),
  T('bathtub', '🛁', 'la baignoire', 'おふろ'),
  T('teddy', '🧸', 'le nounours', 'ぬいぐるみ'),
  T('key', '🔑', 'la clé', 'かぎ'),
  T('phone', '📱', 'le téléphone', 'でんわ'),
  T('book', '📖', 'le livre', 'ほん'),
  T('ball', '⚽', 'le ballon', 'ボール'),
  T('spoon', '🥄', 'la cuillère', 'スプーン'),
  T('umbrella', '☂️', 'le parapluie', 'かさ'),
  T('toothbrush', '🪥', 'la brosse à dents', 'はブラシ'),
  T('scissors', '✂️', 'les ciseaux', 'はさみ'),
  T('pencil', '✏️', 'le crayon', 'えんぴつ'),
  T('clock', '⏰', 'le réveil', 'めざましどけい'),
  T('lamp', '💡', 'l’ampoule', 'でんきゅう'),
];

export const music = [
  T('drum', '🥁', 'le tambour', 'たいこ'),
  T('guitar', '🎸', 'la guitare', 'ギター'),
  T('trumpet', '🎺', 'la trompette', 'トランペット'),
  T('piano', '🎹', 'le piano', 'ピアノ'),
  T('violin', '🎻', 'le violon', 'バイオリン'),
  T('saxophone', '🎷', 'le saxophone', 'サックス'),
  T('accordion', '🪗', 'l’accordéon', 'アコーディオン'),
  T('bell', '🔔', 'la cloche', 'かね'),
];

export const jobs = [
  T('firefighter', '🧑‍🚒', 'le pompier', 'しょうぼうし'),
  T('police', '👮', 'le policier', 'けいさつかん'),
  T('doctor', '🧑‍⚕️', 'le docteur', 'おいしゃさん'),
  T('cook', '🧑‍🍳', 'le cuisinier', 'コックさん'),
  T('farmer', '🧑‍🌾', 'le fermier', 'のうか'),
  T('astronaut', '🧑‍🚀', 'l’astronaute', 'うちゅうひこうし'),
  T('pilot', '🧑‍✈️', 'le pilote', 'パイロット'),
  T('teacher', '🧑‍🏫', 'le professeur', 'せんせい'),
  T('painter', '🧑‍🎨', 'le peintre', 'がか'),
  T('singer', '🧑‍🎤', 'le chanteur', 'かしゅ'),
  T('mechanic', '🧑‍🔧', 'le mécanicien', 'せいびし'),
  T('scientist', '🧑‍🔬', 'le scientifique', 'かがくしゃ'),
];
