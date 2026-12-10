// The parent page's words (parents read them; the children never see this page).
import { lang } from '../core/i18n.js';

const P = {
  title: { fr: 'Pour les parents', ja: 'おうちの かた へ' },
  byTime: { fr: 'Les plus joués', ja: 'よく あそんだ ゲーム' },
  byQuick: { fr: 'Quittés en moins de 30 s', ja: '30びょう いない に やめた ゲーム' },
  empty: { fr: 'Rien n’a encore été joué.', ja: 'まだ なにも あそんで いません。' },
  cols: { fr: ['jeu', 'temps', 'ouvert', 'manches', 'vite quitté'], ja: ['ゲーム', 'じかん', 'ひらいた', 'クリア', 'すぐ やめた'] },
  voice: { fr: 'Voix', ja: 'こえ' },
  music: { fr: 'Musique', ja: 'おんがく' },
  on: { fr: 'oui', ja: 'オン' },
  off: { fr: 'non', ja: 'オフ' },
  clear: { fr: 'Effacer le journal', ja: 'きろく を けす' },
  hint: { fr: 'Appui long de 2 s sur 🐥 ou 🦁 pour revenir ici.', ja: '🐥 か 🦁 を 2びょう おすと ここ に もどれます。' },
};

export const parentText = (key) => P[key][lang()];
