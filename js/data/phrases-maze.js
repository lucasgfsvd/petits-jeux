// Sentences for the maze game (lead an animal to its food or home).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

// à + article: "au fromage", "à la carotte", "à l’os".
const toThe = (w) => w.replace(/^le /, 'au ').replace(/^la /, 'à la ').replace(/^l’/, 'à l’').replace(/^les /, 'aux ');

const M = {
  lead: {
    fr: (f) => `Emmène ${f.who.fr} ${toThe(f.to.fr)} !`,
    ja: (f) => `${f.who.ja} を ${f.to.ja} まで つれて いこう！`,
  },
  eat: { fr: ['Miam miam !', 'Trop bon !', 'Miam, c’est bon !'], ja: ['もぐもぐ！ おいしい！', 'おいしい ね！'] },
  home: { fr: ['À la maison !', 'Bien arrivé !'], ja: ['おうち に ついた！', 'ただいま！'] },
};

/** mazePhrase('lead', friend) — lists give a random variant. */
export function mazePhrase(key, ...args) {
  const p = M[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}
