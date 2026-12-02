// Current language + helpers to read {fr, ja} words and phrases.
// Adding a language = add it to LANGS and give every word/phrase that key.
import { get, set } from './store.js';

export const LANGS = {
  fr: { tts: 'fr-FR', flag: '🇫🇷', name: 'Français' },
  ja: { tts: 'ja-JP', flag: '🇯🇵', name: 'にほんご' },
};

export const lang = () => (get('lang') in LANGS ? get('lang') : 'fr');
export const setLang = (l) => set('lang', l);

// French words are stored with their article ("le chat"): good for learning
// the gender. bare() drops it for labels and first-letter games.
export const bare = (s) => s.replace(/^(le |la |les |l'|l’)/i, '');

/** The word as spoken in sentences (with article in French). */
export const word = (item) => item[lang()];

/** The word as written under a picture. */
export const label = (item) => (lang() === 'fr' ? bare(item.fr) : item.ja);

/** Read a {fr, ja} pair (string, array or function). */
export const tr = (pair) => pair[lang()];
