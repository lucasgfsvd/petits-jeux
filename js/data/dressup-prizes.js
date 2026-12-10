// Dress-up outfits won in the sticker album (a full page gives one; see
// data/prizes.js). Each brings a few new clothes, drawn by the same parts as
// the wardrobe (js/mechanics/dressup/parts-*.js); they show in the drawers
// only once won (js/mechanics/dressup/prizes.js).

const D = (id, slot, icon, fr, ja, look) => ({ id, slot, icon, fr, ja, look, prize: true });

export const prizeItems = [
  D('royal-jacket', 'top', '🤴', 'la veste royale', 'おうさま の ジャケット', { color: '#c62828', sleeves: 'long', deco: 'buttons', jacket: true }),
  D('cape-gold', 'back', '👑', 'la cape dorée', 'きんいろ の マント', { kind: 'cape', color: '#ffb300' }),
  D('butterfly-dress', 'dress', '🦋', 'la robe papillon', 'ちょうちょ の ドレス', { color: '#ba68c8', color2: '#f3e5f5', sleeves: 'short', deco: 'flowers' }),
  D('butterfly-wings', 'back', '🦋', 'les ailes de papillon', 'ちょうちょ の はね', { kind: 'wings', color: '#f48fb1' }),
  D('snow-coat', 'top', '❄️', 'le manteau de neige', 'ゆき の コート', { color: '#e3f2fd', sleeves: 'long', deco: 'buttons', long: true }),
  D('snow-trousers', 'bottom', '❄️', 'le pantalon de neige', 'ゆき の ズボン', { kind: 'trousers', color: '#1565c0' }),
  D('mermaid-dress', 'dress', '🧜', 'la robe de sirène', 'にんぎょ の ドレス', { color: '#26a69a', sleeves: 'none', long: true, deco: 'sequin' }),
  D('rock-jacket', 'top', '🎸', 'la veste de rock star', 'ロックスター の ジャケット', { color: '#212121', sleeves: 'long', deco: 'stars', jacket: true }),
  D('space-top', 'top', '🚀', 'la combinaison de l’espace', 'うちゅう の ふく', { color: '#eceff1', sleeves: 'long', deco: 'star', color2: '#ff7043' }),
  D('space-trousers', 'bottom', '🚀', 'le pantalon de l’espace', 'うちゅう の ズボン', { kind: 'trousers', color: '#cfd8dc', deco: 'shine' }),
  D('space-cape', 'back', '🌌', 'la cape des étoiles', 'ほし の マント', { kind: 'cape', color: '#1a237e' }),
];

const set = (id, icon, fr, ja, wear, hair) => ({ id, icon, fr, ja, wear, hair, prize: true });

export const prizeOutfits = [
  set('royal', '🤴', 'la tenue royale', 'おうさま の ふく',
    { top: 'royal-jacket', bottom: 'jeans', shoes: 'boots-black', hat: 'crown', hand: 'wand', back: 'cape-gold' }),
  set('butterfly', '🦋', 'la tenue papillon', 'ちょうちょ の ふく',
    { dress: 'butterfly-dress', shoes: 'slippers', hat: 'bow', hand: 'flower', back: 'butterfly-wings' }),
  set('snow', '❄️', 'la tenue de neige', 'ゆき の ひ の ふく',
    { top: 'snow-coat', bottom: 'snow-trousers', shoes: 'boots-white', hat: 'beanie' }),
  set('mermaid', '🧜', 'la sirène', 'にんぎょひめ',
    { dress: 'mermaid-dress', shoes: 'sparkle-shoes', hat: 'tiara', hand: 'wand' }, { color: 'mint', style: 'long' }),
  set('rockstar', '🎸', 'la rock star', 'ロックスター',
    { top: 'rock-jacket', bottom: 'shiny-trousers', shoes: 'sneakers-red', glasses: 'sunglasses', hand: 'mic' }, { style: 'spiky' }),
  set('space', '🚀', 'la tenue de l’espace', 'うちゅう の ふく',
    { top: 'space-top', bottom: 'space-trousers', shoes: 'boots-white', glasses: 'star-glasses', back: 'space-cape' }),
];
