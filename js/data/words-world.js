// Sky & weather, feelings, countries.
const W = (id, e, fr, ja) => ({ id, e, fr, ja });

export const sky = [
  W('sun', '☀️', 'le soleil', 'たいよう'),
  W('rain', '🌧️', 'la pluie', 'あめ'),
  W('snow', '❄️', 'la neige', 'ゆき'),
  W('cloud', '☁️', 'le nuage', 'くも'),
  W('storm', '⛈️', 'l’orage', 'かみなり'),
  W('wind', '🌬️', 'le vent', 'かぜ'),
  W('rainbow', '🌈', 'l’arc-en-ciel', 'にじ'),
  W('moon', '🌙', 'la lune', 'つき'),
  W('star', '⭐', 'l’étoile', 'ほし'),
];

// French adjectives in the masculine (prompt: "Qui est content ?").
// Japanese forms read naturally before かお ("うれしい かお").
export const feelings = [
  W('happy', '😀', 'content', 'うれしい'),
  W('sad', '😢', 'triste', 'かなしい'),
  W('angry', '😠', 'en colère', 'おこってる'),
  W('sleepy', '😴', 'fatigué', 'ねむい'),
  W('surprised', '😲', 'surpris', 'びっくりした'),
  W('scared', '😨', 'effrayé', 'こわがってる'),
  W('laughing', '😂', 'mort de rire', 'わらってる'),
  W('sick', '🤒', 'malade', 'ぐあい が わるい'),
];

export const countries = [
  W('fr', '🇫🇷', 'la France', 'フランス'),
  W('jp', '🇯🇵', 'le Japon', 'にほん'),
  W('es', '🇪🇸', 'l’Espagne', 'スペイン'),
  W('it', '🇮🇹', 'l’Italie', 'イタリア'),
  W('de', '🇩🇪', 'l’Allemagne', 'ドイツ'),
  W('gb', '🇬🇧', 'le Royaume-Uni', 'イギリス'),
  W('us', '🇺🇸', 'les États-Unis', 'アメリカ'),
  W('br', '🇧🇷', 'le Brésil', 'ブラジル'),
  W('cn', '🇨🇳', 'la Chine', 'ちゅうごく'),
  W('kr', '🇰🇷', 'la Corée', 'かんこく'),
  W('ca', '🇨🇦', 'le Canada', 'カナダ'),
  W('mx', '🇲🇽', 'le Mexique', 'メキシコ'),
  W('pt', '🇵🇹', 'le Portugal', 'ポルトガル'),
  W('au', '🇦🇺', 'l’Australie', 'オーストラリア'),
  W('in', '🇮🇳', 'l’Inde', 'インド'),
  W('ch', '🇨🇭', 'la Suisse', 'スイス'),
  W('be', '🇧🇪', 'la Belgique', 'ベルギー'),
  W('ar', '🇦🇷', 'l’Argentine', 'アルゼンチン'),
];
