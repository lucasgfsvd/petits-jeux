// Things in the fishing, dinosaur, rocket and drum games, with their words.
const W = (id, e, fr, ja, extra = {}) => ({ id, e, fr, ja, ...extra });

// Fishing. depth: 0 near the surface … 1 at the bottom. Colour fish are drawn
// as SVG in the colour of `color` (an id of js/data/basics.js colors).
export const catches = [
  W('fish-red', null, 'le poisson rouge', 'あか の さかな', { color: 'red', fish: true }),
  W('fish-blue', null, 'le poisson bleu', 'あお の さかな', { color: 'blue', fish: true }),
  W('fish-yellow', null, 'le poisson jaune', 'きいろ の さかな', { color: 'yellow', fish: true }),
  W('fish-green', null, 'le poisson vert', 'みどり の さかな', { color: 'green', fish: true }),
  W('fish-purple', null, 'le poisson violet', 'むらさき の さかな', { color: 'purple', fish: true }),
  W('blowfish', '🐡', 'le poisson-globe', 'ふぐ', { fish: true }),
  W('tropical', '🐠', 'le poisson-clown', 'ねったいぎょ', { fish: true }),
  W('octopus', '🐙', 'la pieuvre', 'たこ', { depth: 0.8 }),
  W('crab', '🦀', 'le crabe', 'かに', { depth: 1 }),
  W('shrimp', '🦐', 'la crevette', 'えび', { depth: 0.6 }),
  W('turtle', '🐢', 'la tortue', 'かめ', { depth: 0.4 }),
  W('squid', '🦑', 'le calmar', 'いか', { depth: 0.7 }),
  W('boot', '🥾', 'la vieille botte', 'ふるい ながぐつ', { depth: 1, surprise: true }),
  W('chest', '💰', 'le trésor', 'たからもの', { depth: 1, surprise: true }),
  W('crown', '👑', 'la couronne', 'おうかん', { depth: 0.9, surprise: true }),
  W('sock', '🧦', 'la chaussette', 'くつした', { depth: 0.5, surprise: true }),
  W('shell', '🐚', 'le coquillage', 'かい', { depth: 1 }),
];

// Dinosaurs: emoji ones, and SVG ones drawn by js/mechanics/dino/draw.js.
export const dinosaurs = [
  W('trex', '🦖', 'le tyrannosaure', 'ティラノサウルス', { roar: 'deep' }),
  W('diplo', '🦕', 'le diplodocus', 'ディプロドクス', { roar: 'hum' }),
  W('trike', null, 'le tricératops', 'トリケラトプス', { svg: 'trike', roar: 'grunt' }),
  W('stego', null, 'le stégosaure', 'ステゴサウルス', { svg: 'stego', roar: 'hum' }),
  W('ptero', null, 'le ptérodactyle', 'プテラノドン', { svg: 'ptero', roar: 'screech' }),
];

export const buried = [
  W('bone', '🦴', 'l’os', 'ほね'),
  W('egg', '🥚', 'l’œuf de dinosaure', 'きょうりゅう の たまご'),
  W('gem', '💎', 'le diamant', 'ほうせき'),
  W('shell', '🐚', 'le fossile de coquillage', 'かい の かせき'),
  W('coin', '🪙', 'la pièce d’or', 'きんか'),
];

// Rocket parts, bottom to top, and what can be touched in space.
export const rocketParts = [
  W('engine', null, 'le moteur', 'エンジン'),
  W('tank', null, 'le réservoir', 'タンク'),
  W('window', null, 'le hublot', 'まど'),
  W('nose', null, 'la pointe', 'ロケット の さき'),
];
export const spaceThings = [
  W('earth', '🌍', 'la Terre', 'ちきゅう'),
  W('moon', '🌙', 'la lune', 'つき'),
  W('saturn', '🪐', 'Saturne', 'どせい'),
  W('sun', '☀️', 'le soleil', 'たいよう'),
  W('star', '⭐', 'l’étoile', 'ほし'),
  W('comet', '☄️', 'la comète', 'すいせい'),
  W('alien', '👽', 'l’extraterrestre', 'うちゅうじん'),
  W('ufo', '🛸', 'la soucoupe volante', 'ユーフォー'),
  W('satellite', '🛰️', 'le satellite', 'じんこうえいせい'),
  W('astronaut', '🧑‍🚀', 'l’astronaute', 'うちゅうひこうし'),
];

// Drum kit pads (sound = a voice in js/mechanics/drums/kit-sounds.js).
export const drumPads = [
  W('kick', '🥁', 'la grosse caisse', 'バスドラム', { color: '#e53935' }),
  W('snare', '🪘', 'la caisse claire', 'スネア', { color: '#1e88e5' }),
  W('tom1', '⚡', 'le tom', 'タム', { color: '#43a047' }),
  W('tom2', '💥', 'le gros tom', 'おおきい タム', { color: '#8e24aa' }),
  W('hihat', '🔔', 'la charleston', 'ハイハット', { color: '#fdd835' }),
  W('cymbal', '✨', 'la cymbale', 'シンバル', { color: '#fb8c00' }),
  W('cowbell', '🐄', 'la cloche de vache', 'カウベル', { color: '#6d4c41' }),
  W('clap', '👏', 'les mains', 'てびょうし', { color: '#ec407a' }),
];
