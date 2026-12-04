// Sentences for the calendar games, in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const C = {
  daysInOrder: { fr: 'Touche les jours dans l’ordre !', ja: 'ようび を じゅんばん に タッチ！' },
  monthsInOrder: { fr: 'Touche les mois dans l’ordre !', ja: 'つき を じゅんばん に タッチ！' },
  after: { fr: (w) => `Qu’est-ce qui vient après ${w} ?`, ja: (w) => `${w} の つぎ、なにようび？` },
  before: { fr: (w) => `Qu’est-ce qui vient avant ${w} ?`, ja: (w) => `${w} の まえ、なにようび？` },
  today: { fr: (d) => `Aujourd’hui, c’est ${d}.`, ja: (d) => `きょう、${d}。` },
  tomorrow: { fr: 'Demain, c’est quel jour ?', ja: 'あした、なにようび？' },
  yesterday: { fr: 'Hier, c’était quel jour ?', ja: 'きのう、なにようび？' },
  dayAfterTomorrow: { fr: 'Après-demain, c’est quel jour ?', ja: 'あさって、なにようび？' },
  dayBeforeYesterday: { fr: 'Avant-hier, c’était quel jour ?', ja: 'おととい、なにようび？' },
  whichSeason: { fr: 'Range chaque mois dans sa saison !', ja: 'つき を きせつ に わけて ね！' },
  monthIsIn: { fr: (m, s) => `${cap(m)}, c’est ${s === 'le printemps' ? 'au printemps' : `en ${s.replace(/^(l’|le )/, '')}`} !`, ja: (m, s) => `${m}、${s}！` },
  findDate: { fr: (d) => `Trouve ${d} !`, ja: (d) => `${d}、どこかな？` },
  findDayDate: { fr: (day, d) => `Trouve le ${day} ${d.replace(/^le /, '')} !`, ja: (day, d) => `${day}、${d}、どこかな？` },
  daysUntil: {
    fr: (d, ev) => `Aujourd’hui, c’est ${d}. Dans combien de jours est ${ev} ?`,
    ja: (d, ev) => `きょう、${d}。 ${ev} まで あと なんにち？`,
  },
  inMonth: { fr: (ev) => `${cap(ev)}, c’est en quel mois ?`, ja: (ev) => `${ev}、なんがつ？` },
  eventIsIn: { fr: (ev, m) => `${cap(ev)}, c’est en ${m} !`, ja: (ev, m) => `${ev}、${m}！` },
  birthday: { fr: 'ton anniversaire', ja: 'たんじょうび' },
  todayWord: { fr: 'aujourd’hui', ja: 'きょう' },
  whenSeason: { fr: (s) => `Où est ${s} ?`, ja: (s) => `${s}、どこかな？` },
};

export function calPhrase(key, ...args) {
  const p = C[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}
