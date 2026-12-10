// Dress-up wardrobe: every item has a slot, a drawer icon, its word, and a
// `look` that js/mechanics/dressup/parts-*.js knows how to draw.
// Slots: top, bottom, dress (replaces top + bottom), shoes, hat, glasses, hand, back.
// byId also knows the clothes won in the album (data/dressup-prizes.js).
import { prizeItems } from './dressup-prizes.js';

const D = (id, slot, icon, fr, ja, look) => ({ id, slot, icon, fr, ja, look });

export const items = [
  // tops
  D('tee-red', 'top', '👕', 'le tee-shirt rouge', 'あかい Tシャツ', { color: '#e53935', sleeves: 'short' }),
  D('tee-yellow', 'top', '👕', 'le tee-shirt jaune', 'きいろい Tシャツ', { color: '#fdd835', sleeves: 'short', deco: 'heart' }),
  D('stripes', 'top', '👕', 'la marinière', 'しましま の シャツ', { color: '#fff', color2: '#1e3a8a', sleeves: 'long', deco: 'stripes' }),
  D('sweater', 'top', '🧶', 'le pull vert', 'みどり の セーター', { color: '#43a047', sleeves: 'long' }),
  D('jacket-gold', 'top', '✨', 'la veste à paillettes dorée', 'きんいろ の キラキラ ジャケット', { color: '#f9a825', sleeves: 'long', deco: 'sequin', jacket: true }),
  D('jacket-silver', 'top', '✨', 'la veste à paillettes argentée', 'ぎんいろ の キラキラ ジャケット', { color: '#b0bec5', sleeves: 'long', deco: 'sequin', jacket: true }),
  D('crop-pink', 'top', '💖', 'le haut à paillettes rose', 'ピンク の キラキラ トップス', { color: '#ec407a', sleeves: 'none', deco: 'sequin', crop: true }),
  D('jacket-star', 'top', '⭐', 'la veste à étoiles', 'ほし の ジャケット', { color: '#ffeb3b', sleeves: 'long', deco: 'stars', jacket: true }),
  D('jersey', 'top', '⚽', 'le maillot de foot', 'サッカー の ユニフォーム', { color: '#1565c0', color2: '#fff', sleeves: 'short', deco: 'number' }),
  D('raincoat', 'top', '🧥', 'l’imperméable', 'レインコート', { color: '#fdd835', sleeves: 'long', deco: 'buttons', long: true }),
  D('pyjama-top', 'top', '🌙', 'le haut de pyjama', 'パジャマ の うわぎ', { color: '#90caf9', sleeves: 'long', deco: 'stars' }),
  D('leotard', 'top', '🩰', 'le justaucorps', 'レオタード', { color: '#f8bbd0', sleeves: 'none' }),
  D('hero-top', 'top', '🦸', 'le costume de super-héros', 'ヒーロー の ふく', { color: '#1e88e5', sleeves: 'long', deco: 'star', color2: '#fdd835' }),
  // bottoms
  D('jeans', 'bottom', '👖', 'le jean', 'ジーンズ', { kind: 'trousers', color: '#3f51b5' }),
  D('pink-trousers', 'bottom', '👖', 'le pantalon rose', 'ピンク の ズボン', { kind: 'trousers', color: '#f48fb1' }),
  D('shiny-trousers', 'bottom', '🖤', 'le pantalon brillant', 'ピカピカ の ズボン', { kind: 'trousers', color: '#212121', deco: 'shine' }),
  D('shorts', 'bottom', '🩳', 'le short vert', 'みどり の ショートパンツ', { kind: 'shorts', color: '#7cb342' }),
  D('foot-shorts', 'bottom', '🩳', 'le short de foot', 'サッカー の パンツ', { kind: 'shorts', color: '#fafafa' }),
  D('skirt-red', 'bottom', '👗', 'la jupe rouge', 'あかい スカート', { kind: 'skirt', color: '#e53935' }),
  D('skirt-pleat', 'bottom', '🖤', 'la jupe plissée', 'プリーツ スカート', { kind: 'pleated', color: '#263238' }),
  D('tutu-pink', 'bottom', '🩰', 'le tutu rose', 'ピンク の チュチュ', { kind: 'tutu', color: '#f8bbd0' }),
  D('tutu-purple', 'bottom', '🩰', 'le tutu violet', 'むらさき の チュチュ', { kind: 'tutu', color: '#ce93d8' }),
  D('pyjama-bottom', 'bottom', '🌙', 'le bas de pyjama', 'パジャマ の ズボン', { kind: 'trousers', color: '#90caf9', deco: 'stars' }),
  // dresses
  D('princess', 'dress', '👑', 'la robe de princesse', 'おひめさま の ドレス', { color: '#ce93d8', color2: '#f3e5f5', sleeves: 'short', long: true, deco: 'sparkle' }),
  D('party', 'dress', '👗', 'la robe de fête', 'パーティー の ドレス', { color: '#d81b60', sleeves: 'none' }),
  D('flowers', 'dress', '🌼', 'la robe à fleurs', 'はながら の ワンピース', { color: '#fff59d', sleeves: 'short', deco: 'flowers' }),
  D('stage-dress', 'dress', '💃', 'la robe de scène à paillettes', 'キラキラ の ステージ ドレス', { color: '#7e57c2', sleeves: 'none', deco: 'sequin' }),
  // shoes
  D('sneakers-white', 'shoes', '👟', 'les baskets blanches', 'しろい スニーカー', { kind: 'sneaker', color: '#fafafa' }),
  D('sneakers-red', 'shoes', '👟', 'les baskets rouges', 'あかい スニーカー', { kind: 'sneaker', color: '#e53935' }),
  D('boots-black', 'shoes', '🥾', 'les bottes noires', 'くろい ブーツ', { kind: 'boot', color: '#212121' }),
  D('boots-white', 'shoes', '🥾', 'les bottes blanches', 'しろい ブーツ', { kind: 'boot', color: '#fafafa' }),
  D('rainboots', 'shoes', '🌧️', 'les bottes de pluie', 'ながぐつ', { kind: 'boot', color: '#fdd835' }),
  D('slippers', 'shoes', '🩰', 'les chaussons de danse', 'バレエ シューズ', { kind: 'slipper', color: '#f8bbd0' }),
  D('sparkle-shoes', 'shoes', '👠', 'les chaussures qui brillent', 'キラキラ の くつ', { kind: 'slipper', color: '#ffd54f', deco: 'sequin' }),
  D('cleats', 'shoes', '⚽', 'les crampons', 'サッカー の くつ', { kind: 'sneaker', color: '#212121' }),
  // hats
  D('cap', 'hat', '🧢', 'la casquette', 'キャップ', { kind: 'cap', color: '#e53935' }),
  D('crown', 'hat', '👑', 'la couronne', 'おうかん', { kind: 'crown', color: '#fbc02d' }),
  D('bow', 'hat', '🎀', 'le nœud', 'リボン', { kind: 'bow', color: '#ec407a' }),
  D('cat-ears', 'hat', '🐱', 'les oreilles de chat', 'ねこみみ', { kind: 'cat', color: '#212121' }),
  D('beanie', 'hat', '🧶', 'le bonnet', 'ニット ぼう', { kind: 'beanie', color: '#5c6bc0' }),
  D('rainhat', 'hat', '☔', 'le chapeau de pluie', 'レイン ハット', { kind: 'rainhat', color: '#fdd835' }),
  D('tiara', 'hat', '💎', 'le diadème', 'ティアラ', { kind: 'tiara', color: '#e0e0e0' }),
  // glasses
  D('round-glasses', 'glasses', '👓', 'les lunettes rondes', 'まるい めがね', { kind: 'round', color: '#5d4037' }),
  D('sunglasses', 'glasses', '🕶️', 'les lunettes de soleil', 'サングラス', { kind: 'sun', color: '#212121' }),
  D('star-glasses', 'glasses', '🌟', 'les lunettes étoiles', 'ほし の めがね', { kind: 'star', color: '#ff4081' }),
  D('heart-glasses', 'glasses', '💕', 'les lunettes cœur', 'ハート の めがね', { kind: 'heart', color: '#e53935' }),
  D('mask', 'glasses', '🦸', 'le masque de super-héros', 'ヒーロー の マスク', { kind: 'mask', color: '#e53935' }),
  // in the hand
  D('mic', 'hand', '🎤', 'le micro', 'マイク', { kind: 'mic', color: '#9e9e9e' }),
  D('lightstick', 'hand', '🪄', 'le bâton lumineux', 'ペンライト', { kind: 'lightstick', color: '#e040fb' }),
  D('wand', 'hand', '✨', 'la baguette magique', 'まほう の ステッキ', { kind: 'wand', color: '#fdd835' }),
  D('ball', 'hand', '⚽', 'le ballon', 'ボール', { kind: 'ball', color: '#fafafa' }),
  D('umbrella', 'hand', '☂️', 'le parapluie', 'かさ', { kind: 'umbrella', color: '#e53935' }),
  D('flower', 'hand', '🌸', 'la fleur', 'はな', { kind: 'flower', color: '#f06292' }),
  // on the back
  D('cape-red', 'back', '🦸', 'la cape rouge', 'あかい マント', { kind: 'cape', color: '#e53935' }),
  D('cape-purple', 'back', '🦹', 'la cape violette', 'むらさき の マント', { kind: 'cape', color: '#7b1fa2' }),
  D('wings', 'back', '🧚', 'les ailes de fée', 'ようせい の はね', { kind: 'wings', color: '#b3e5fc' }),
];

export const byId = new Map([...items, ...prizeItems].map((i) => [i.id, i]));

// Drawer tabs, by picture. 'hair' and 'sets' are special drawers. Clothes come
// first so the children dress the character piece by piece; ready-made outfits last.
export const tabs = [
  { id: 'top', icon: '👕', fr: 'les hauts', ja: 'うわぎ' },
  { id: 'bottom', icon: '👖', fr: 'les pantalons et les jupes', ja: 'ズボン と スカート' },
  { id: 'dress', icon: '👗', fr: 'les robes', ja: 'ドレス' },
  { id: 'shoes', icon: '👟', fr: 'les chaussures', ja: 'くつ' },
  { id: 'hat', icon: '👒', fr: 'les chapeaux', ja: 'ぼうし' },
  { id: 'glasses', icon: '🕶️', fr: 'les lunettes', ja: 'めがね' },
  { id: 'hand', icon: '🎤', fr: 'les accessoires', ja: 'こもの' },
  { id: 'back', icon: '🧚', fr: 'les capes et les ailes', ja: 'マント と はね' },
  { id: 'hair', icon: '💇', fr: 'les cheveux', ja: 'かみがた' },
  { id: 'sets', icon: '⭐', fr: 'les tenues', ja: 'コーデ' },
];

export const skins = ['#ffe0bd', '#f1c27d', '#e0ac69', '#c68642', '#8d5524'];

export const hairColors = [
  { id: 'black', hex: '#2b2b2b', fr: 'les cheveux noirs', ja: 'くろい かみ' },
  { id: 'brown', hex: '#6d4c41', fr: 'les cheveux marron', ja: 'ちゃいろ の かみ' },
  { id: 'blond', hex: '#f4c542', fr: 'les cheveux blonds', ja: 'きんいろ の かみ' },
  { id: 'red', hex: '#e65100', fr: 'les cheveux roux', ja: 'オレンジ の かみ' },
  { id: 'pink', hex: '#f06292', fr: 'les cheveux roses', ja: 'ピンク の かみ' },
  { id: 'blue', hex: '#42a5f5', fr: 'les cheveux bleus', ja: 'あおい かみ' },
  { id: 'purple', hex: '#9575cd', fr: 'les cheveux violets', ja: 'むらさき の かみ' },
  { id: 'mint', hex: '#4db6ac', fr: 'les cheveux menthe', ja: 'ミント の かみ' },
  { id: 'silver', hex: '#cfd8dc', fr: 'les cheveux argentés', ja: 'ぎんいろ の かみ' },
];

export const hairStyles = [
  { id: 'short', icon: '👦', fr: 'les cheveux courts', ja: 'みじかい かみ' },
  { id: 'long', icon: '👧', fr: 'les cheveux longs', ja: 'ながい かみ' },
  { id: 'pigtails', icon: '🎀', fr: 'les couettes', ja: 'ふたつ むすび' },
  { id: 'bun', icon: '🍡', fr: 'le chignon', ja: 'おだんご ヘア' },
  { id: 'spiky', icon: '⚡', fr: 'les cheveux en pétard', ja: 'ツンツン ヘア' },
];

const set = (id, icon, fr, ja, wear, hair) => ({ id, icon, fr, ja, wear, hair });
export const outfits = [
  set('kpop-silver', '🎤', 'la tenue de scène argentée', 'ぎんいろ の ステージ いしょう',
    { top: 'jacket-silver', bottom: 'shiny-trousers', shoes: 'boots-white', glasses: 'sunglasses', hand: 'mic' }, { color: 'pink', style: 'spiky' }),
  set('kpop-pink', '💖', 'la tenue de scène rose', 'ピンク の ステージ いしょう',
    { top: 'crop-pink', bottom: 'skirt-pleat', shoes: 'boots-black', hat: 'cat-ears', hand: 'lightstick' }, { color: 'purple', style: 'long' }),
  set('kpop-gold', '🌟', 'la tenue de scène dorée', 'きんいろ の ステージ いしょう',
    { top: 'jacket-gold', bottom: 'shiny-trousers', shoes: 'sparkle-shoes', glasses: 'star-glasses', hand: 'mic' }, { color: 'mint', style: 'short' }),
  set('pyjamas', '🌙', 'le pyjama', 'パジャマ', { top: 'pyjama-top', bottom: 'pyjama-bottom', hat: 'beanie' }),
  set('rain', '☔', 'la tenue de pluie', 'あめ の ひ の ふく', { top: 'raincoat', bottom: 'jeans', shoes: 'rainboots', hat: 'rainhat', hand: 'umbrella' }),
  set('football', '⚽', 'la tenue de foot', 'サッカー の ふく', { top: 'jersey', bottom: 'foot-shorts', shoes: 'cleats', hand: 'ball' }),
  set('ballerina', '🩰', 'la tenue de danse', 'バレエ の ふく', { top: 'leotard', bottom: 'tutu-pink', shoes: 'slippers', hat: 'tiara' }, { style: 'bun' }),
  set('princess', '👑', 'la princesse', 'おひめさま', { dress: 'princess', shoes: 'sparkle-shoes', hat: 'crown', hand: 'wand' }),
  set('hero', '🦸', 'le super-héros', 'スーパー ヒーロー', { top: 'hero-top', bottom: 'jeans', shoes: 'boots-black', glasses: 'mask', back: 'cape-red' }),
  set('fairy', '🧚', 'la fée', 'ようせい', { dress: 'flowers', shoes: 'slippers', hat: 'bow', hand: 'flower', back: 'wings' }),
];
