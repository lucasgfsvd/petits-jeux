// Words and sentences for the pet to look after (ペット): feed it, wash it,
// put it to bed. Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const W = (id, e, fr, ja, extra = {}) => ({ id, e, fr, ja, ...extra });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const petFoods = {
  bone: W('bone', '🦴', 'l’os', 'ほね'),
  fish: W('fish', '🐟', 'le poisson', 'さかな'),
  carrot: W('carrot', '🥕', 'la carotte', 'にんじん'),
  milk: W('milk', '🥛', 'le lait', 'ミルク'),
  salad: W('salad', '🥬', 'la salade', 'レタス'),
  corn: W('corn', '🌽', 'le maïs', 'とうもろこし'),
  apple: W('apple', '🍎', 'la pomme', 'りんご'),
};

const F = petFoods;
// `to`: "au chiot" — every pet here is masculine in French, so "Donne … au …".
export const pets = [
  W('dog', '🐶', 'le chiot', 'こいぬ', { to: 'au chiot', likes: [F.bone, F.carrot] }),
  W('cat', '🐱', 'le chaton', 'こねこ', { to: 'au chaton', likes: [F.fish, F.milk] }),
  W('rabbit', '🐰', 'le lapin', 'うさぎ', { to: 'au lapin', likes: [F.carrot, F.salad] }),
  W('hamster', '🐹', 'le hamster', 'ハムスター', { to: 'au hamster', likes: [F.corn, F.apple] }),
];

export const petThings = {
  sponge: W('sponge', '🧽', 'l’éponge', 'スポンジ'),
  shower: W('shower', '🚿', 'la douche', 'シャワー'),
  blanket: W('blanket', '', 'la couverture', 'もうふ'),
  teddy: W('teddy', '🧸', 'le doudou', 'ぬいぐるみ'),
  lamp: W('lamp', '💡', 'la lumière', 'でんき'),
};

const P = {
  feed: { fr: (p) => `Donne à manger ${p.to} !`, ja: (p) => `${p.ja} に ごはん を あげよう！` },
  feedThis: { fr: (p, f) => `Donne ${f.fr} ${p.to} !`, ja: (p, f) => `${p.ja} に ${f.ja} を あげよう！` },
  notThat: { fr: (p, f) => `Non merci ! ${cap(p.fr)} veut ${f.fr}.`, ja: (p, f) => `${f.ja} が いい な！` },
  yum: { fr: ['Miam miam !', 'Hmm, c’est bon !', 'Miam !'], ja: ['もぐもぐ！', 'おいしい！', 'ぱくぱく！'] },
  more: { fr: ['Encore un !', 'Encore !'], ja: ['もう ひとつ！', 'もっと！'] },
  wash: { fr: (p) => `Lave ${p.fr} avec l’éponge !`, ja: (p) => `スポンジ で ${p.ja} を あらおう！` },
  rinse: { fr: 'Rince avec la douche !', ja: 'シャワー で ながそう！' },
  clean: { fr: ['Tout propre !', 'Il brille !'], ja: ['ぴかぴか！', 'きれい に なった！'] },
  bed: { fr: (p) => `Mets la couverture sur ${p.fr} !`, ja: (p) => `${p.ja} に もうふ を かけて ね！` },
  teddy: { fr: (p) => `Donne le doudou ${p.to} !`, ja: (p) => `${p.ja} に ぬいぐるみ を わたして ね！` },
  lamp: { fr: 'Éteins la lumière !', ja: 'でんき を けして ね！' },
  night: { fr: ['Bonne nuit !', 'Fais de beaux rêves !'], ja: ['おやすみ なさい！', 'いい ゆめ を！'] },
  happy: { fr: (p) => `${cap(p.fr)} est tout content !`, ja: (p) => `${p.ja}、 うれしそう！` },
};

export function petPhrase(key, ...args) {
  const p = P[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}
