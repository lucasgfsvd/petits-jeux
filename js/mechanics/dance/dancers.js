// The dancers to choose from. Every dancer is one SVG with the dress-up
// skeleton (viewBox -10 -10 220 380): groups .arm-l/.arm-r pivot at the
// shoulders (61,146)/(139,146), .leg-l/.leg-r at the hips (86,232)/(114,232),
// hands at y≈236, feet at y≈350, head centred at (100,84). The children's
// figures come from dress-up; the bear, robot and cat are drawn here.
import { get } from '../../core/store.js';
import { figureSvg, defaultLook } from '../dressup/figure.js';
import { applyOutfit } from '../dressup/drawer.js';
import { outfits } from '../../data/dressup.js';

const outfit = (id) => outfits.find((o) => o.id === id);

function limbs({ arm, hand, leg, foot }) {
  const armG = (s, x) => `<g class="limb arm-${s}"><rect x="${x - 11}" y="138" width="22" height="94" rx="11" fill="${arm}"/>`
    + `<circle cx="${x}" cy="236" r="13" fill="${hand}"/></g>`;
  const legG = (s, x) => `<g class="limb leg-${s}"><rect x="${x - 12}" y="226" width="24" height="122" rx="12" fill="${leg}"/>`
    + `<ellipse cx="${x}" cy="350" rx="17" ry="9" fill="${foot}"/></g>`;
  return { arms: armG('l', 61) + armG('r', 139), legs: legG('l', 86) + legG('r', 114) };
}

const eyes = '<ellipse cx="81" cy="88" rx="7" ry="9" fill="#3e2723"/><ellipse cx="119" cy="88" rx="7" ry="9" fill="#3e2723"/>'
  + '<circle cx="83.5" cy="84.5" r="2.6" fill="#fff"/><circle cx="121.5" cy="84.5" r="2.6" fill="#fff"/>';
const wrap = (inner) => `<svg class="figure" viewBox="-10 -10 220 380" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

function bear() {
  const c = '#8d6e63';
  const l = limbs({ arm: c, hand: '#6d4c41', leg: c, foot: '#6d4c41' });
  return wrap(`${l.legs}<rect x="62" y="134" width="76" height="110" rx="34" fill="${c}"/>`
    + '<ellipse cx="100" cy="196" rx="26" ry="34" fill="#d7ccc8"/>'
    + `${l.arms}<g class="head"><circle cx="56" cy="44" r="20" fill="${c}"/><circle cx="144" cy="44" r="20" fill="${c}"/>`
    + '<circle cx="56" cy="44" r="10" fill="#d7ccc8"/><circle cx="144" cy="44" r="10" fill="#d7ccc8"/>'
    + `<circle cx="100" cy="84" r="52" fill="${c}"/><ellipse cx="100" cy="106" rx="24" ry="18" fill="#d7ccc8"/>`
    + `${eyes}<ellipse cx="100" cy="98" rx="9" ry="6" fill="#3e2723"/>`
    + '<path d="M90 112 Q100 120 110 112" stroke="#3e2723" stroke-width="3" fill="none" stroke-linecap="round"/></g>');
}

function cat() {
  const c = '#ffb74d';
  const l = limbs({ arm: c, hand: '#fff3e0', leg: c, foot: '#fff3e0' });
  return wrap('<path d="M130 228 Q190 220 176 150 Q172 132 184 126" stroke="#ffb74d" stroke-width="14" fill="none" stroke-linecap="round"/>'
    + `${l.legs}<rect x="64" y="134" width="72" height="110" rx="30" fill="${c}"/>`
    + '<path d="M70 160 h20 M70 182 h16 M110 160 h20 M114 182 h16" stroke="#e65100" stroke-width="5" stroke-linecap="round"/>'
    + `${l.arms}<g class="head"><path d="M52 60 L58 14 L92 40 Z M148 60 L142 14 L108 40 Z" fill="${c}"/>`
    + '<path d="M60 52 L63 26 L84 42 Z M140 52 L137 26 L116 42 Z" fill="#f8bbd0"/>'
    + `<circle cx="100" cy="84" r="52" fill="${c}"/>${eyes}<path d="M95 100 h10 l-5 6 z" fill="#ec407a"/>`
    + '<path d="M100 106 Q92 114 86 108 M100 106 Q108 114 114 108" stroke="#5d4037" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<path d="M60 100 h-26 M60 108 h-24 M140 100 h26 M140 108 h24" stroke="#5d4037" stroke-width="2.5" stroke-linecap="round"/></g>');
}

function robot() {
  const c = '#b0bec5';
  const l = limbs({ arm: '#90a4ae', hand: '#ffca28', leg: '#90a4ae', foot: '#546e7a' });
  return wrap(`${l.legs}<rect x="60" y="132" width="80" height="108" rx="10" fill="${c}"/>`
    + '<rect x="76" y="150" width="48" height="36" rx="6" fill="#263238"/>'
    + '<circle cx="88" cy="168" r="6" fill="#ef5350"/><circle cx="104" cy="168" r="6" fill="#66bb6a"/><circle cx="118" cy="168" r="5" fill="#ffca28"/>'
    + `${l.arms}<g class="head"><line x1="100" y1="34" x2="100" y2="10" stroke="#78909c" stroke-width="5"/>`
    + '<circle cx="100" cy="8" r="9" fill="#ef5350"/>'
    + `<rect x="52" y="34" width="96" height="94" rx="18" fill="${c}"/>`
    + '<rect x="66" y="62" width="28" height="22" rx="6" fill="#4dd0e1"/><rect x="106" y="62" width="28" height="22" rx="6" fill="#4dd0e1"/>'
    + '<rect x="78" y="100" width="44" height="10" rx="5" fill="#455a64"/>'
    + '<rect x="40" y="70" width="12" height="28" rx="4" fill="#78909c"/><rect x="148" y="70" width="12" height="28" rx="4" fill="#78909c"/></g>');
}

/** Each dancer: picker icon, its name, and its SVG. */
export const dancers = [
  { id: 'me', icon: '🪞', fr: 'mon personnage', ja: 'わたし の キャラクター', svg: () => figureSvg(get('dressLook') || defaultLook()) },
  { id: 'ballerina', icon: '🩰', fr: 'la danseuse', ja: 'バレリーナ', svg: () => figureSvg(applyOutfit({ ...defaultLook(), hair: { color: '#f4c542', style: 'bun' } }, outfit('ballerina'))) },
  { id: 'boy', icon: '👦', fr: 'le garçon', ja: 'おとこ の こ', svg: () => figureSvg({ ...defaultLook(), skin: '#e0ac69', hair: { color: '#2b2b2b', style: 'short' } }) },
  { id: 'star', icon: '🎤', fr: 'la star', ja: 'スター', svg: () => figureSvg(applyOutfit(defaultLook(), outfit('kpop-silver'))) },
  { id: 'bear', icon: '🐻', fr: 'l’ours', ja: 'くま', svg: bear },
  { id: 'robot', icon: '🤖', fr: 'le robot', ja: 'ロボット', svg: robot },
  { id: 'cat', icon: '🐱', fr: 'le chat', ja: 'ねこ', svg: cat },
];
