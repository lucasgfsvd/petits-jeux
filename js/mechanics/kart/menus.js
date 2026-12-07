// The screens around a race: choose a track by its picture, choose a kart by
// its colour, and the podium with its celebration.
import { h, sleep } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { word, label } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { confetti } from '../../core/celebrate.js';
import { colors } from '../../data/basics.js';
import { allAnimals } from '../../data/words-living.js';
import { kartPhrase } from '../../data/phrases-kart.js';
import { sports } from '../sports/sounds.js';
import { THEMES, KART_COLORS } from './themes.js';
import { buildTrack, HW } from './track.js';

export const KARTS = KART_COLORS.map(([c, a]) => {
  const color = colors.find((x) => x.id === c);
  return { id: c, color, hex: color.hex, e: allAnimals.find((x) => x.id === a).e };
});

const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); fn(); });

function preview(theme) {
  const t = buildTrack(theme);
  const c = h('canvas', { class: 'kart-map', width: 300, height: 210 });
  const g = c.getContext('2d');
  g.fillStyle = theme.ground;
  g.fillRect(0, 0, 300, 210);
  g.scale(300 / (10.4 * 230), 210 / (7.4 * 230));
  g.translate(0.2 * 230, 0.2 * 230);
  g.lineJoin = 'round';
  g.lineWidth = HW * 2 + 40;
  g.strokeStyle = theme.kerbA;
  g.stroke(t.path);
  g.lineWidth = HW * 2;
  g.strokeStyle = theme.road;
  g.stroke(t.path);
  return c;
}

export function pickTrack(ctx) {
  return new Promise((resolve) => {
    const cards = THEMES.map((th) => {
      const b = h('button', { class: 'kart-track', style: { background: th.ground } }, preview(th), h('span', { class: 'icon' }, th.icon));
      tap(b, () => { ctx.say(kartPhrase('trackIs', word(th.name))); resolve(th); });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'kart-tracks' }, ...cards));
    ctx.ask(() => kartPhrase('pickTrack'));
  });
}

export function pickKart(ctx) {
  return new Promise((resolve) => {
    const btns = KARTS.map((k) => {
      const b = h('button', { class: 'kart-driver', style: { background: k.hex } }, k.e);
      tap(b, () => { sports.boost(); ctx.say(kartPhrase('kartIs', label(k.color))); resolve(k); });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'kart-pick' }, ...btns));
    ctx.ask(() => kartPhrase('pickKart'));
  });
}

const STEPS = [{ h: '46%', bg: '#ffb300', n: '1' }, { h: '34%', bg: '#90a4ae', n: '2' }, { h: '24%', bg: '#a1887f', n: '3' }];

/** The podium; resolves 'again' (same track) or 'track' (choose another). */
export async function podium(ctx, me, res) {
  const top3 = res.order.slice(0, 3);
  const steps = [1, 0, 2].map((i) => {
    const k = top3[i];
    const s = STEPS[i];
    return speakable(h('div', { class: `kart-step${k === me ? ' me' : ''}`, style: { height: s.h, background: s.bg } },
      h('span', { class: 'who', style: { background: k.hex } }, k.e), s.n), kartPhrase('podiumStep', i, label(k.color)));
  });
  const choice = new Promise((resolve) => {
    const again = h('button', {}, '🔁');
    const other = h('button', {}, '🗺️');
    tap(again, () => resolve('again'));
    tap(other, () => resolve('track'));
    ctx.stage.replaceChildren(h('div', { class: 'kart-podium' }, ...steps), h('div', { class: 'kart-again' }, again, other));
  });
  sfx.fanfare();
  sports.cheer();
  confetti(res.place === 0 ? 70 : 45);
  await ctx.say(kartPhrase('place', res.place));
  await sleep(200);
  ctx.say(kartPhrase('starsCaught', res.stars));
  return choice;
}
