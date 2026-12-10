// Balloons: a bunch of shiny balloons floats up from the bottom, swaying on
// their strings; three of them pop on their own on the way (a pop and a
// burst of bits). Calm: fewer balloons, slower, none pops.
import { h } from '../ui.js';
import { useStyle } from '../style.js';
import { cheer } from '../celebrate-sounds.js';
import { layerOn, run, calm, rand, COLORS } from './kit.js';

useStyle('cel-balloons', `
.cel-balloons .bal { position: absolute; top: 100%; width: 96px; height: 190px; margin-left: -48px; }
.cel-balloons .skin { position: absolute; left: 0; top: 0; width: 96px; height: 116px;
  border-radius: 50% 50% 48% 48% / 56% 56% 44% 44%;
  background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.75) 0 9%, rgba(255,255,255,0) 22%), var(--c);
  box-shadow: inset -10px -12px 0 rgba(0,0,0,.12); }
.cel-balloons .skin::after { content: ''; position: absolute; left: 50%; bottom: -9px; margin-left: -8px;
  border: 8px solid transparent; border-bottom: 11px solid var(--c); transform: rotate(180deg); }
.cel-balloons .string { position: absolute; left: 47px; top: 124px; width: 2px; height: 66px; background: rgba(90,90,90,.55);
  border-radius: 2px; transform-origin: top; }
.cel-balloons .shard { position: absolute; width: 22px; height: 22px; border-radius: 50% 10% 50% 10%; margin: -11px 0 0 -11px; }
`);

const RISE_MS = 2500;

function balloon(layer, x, color, delay, quiet) {
  const skin = h('div', { class: 'skin', style: { '--c': color } });
  const string = h('div', { class: 'string' });
  const b = h('div', { class: 'bal' }, skin, string);
  b.style.left = `${x}px`;
  layer.append(b);
  const lift = (layer.clientHeight || window.innerHeight) + 260;
  const sway = rand(18, 40) * (Math.random() < 0.5 ? -1 : 1);
  const scale = rand(0.8, 1.15);
  const dur = quiet ? RISE_MS + 200 : rand(RISE_MS - 500, RISE_MS - 100);
  const rise = b.animate([
    { transform: `translate(0, 0) scale(${scale}) rotate(0deg)` },
    { transform: `translate(${sway}px, ${-lift * 0.35}px) scale(${scale}) rotate(${sway / 6}deg)`, offset: 0.35 },
    { transform: `translate(${-sway}px, ${-lift * 0.7}px) scale(${scale}) rotate(${-sway / 6}deg)`, offset: 0.7 },
    { transform: `translate(0, ${-lift}px) scale(${scale}) rotate(0deg)` },
  ], { duration: dur, delay, easing: 'ease-in', fill: 'both' });
  string.animate([{ transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }],
    { duration: 500, iterations: 6, direction: 'alternate', easing: 'ease-in-out' });
  return { b, skin, string, rise, color, popAt: (delay + dur * 0.7) / 1000 }; // popAt: about mid-screen
}

function pop(layer, bal) {
  const r = bal.skin.getBoundingClientRect();
  const box = layer.getBoundingClientRect();
  const cx = r.left + r.width / 2 - box.left;
  const cy = r.top + r.height / 2 - box.top;
  bal.rise.pause();
  bal.skin.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.35)', opacity: 0 }],
    { duration: 120, fill: 'forwards' });
  bal.string.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(60px)' }],
    { duration: 500, fill: 'forwards', easing: 'ease-in' });
  for (let i = 0; i < 10; i++) {
    const s = h('div', { class: 'shard', style: { background: bal.color } });
    s.style.left = `${cx}px`;
    s.style.top = `${cy}px`;
    layer.append(s);
    const a = (Math.PI * 2 * i) / 10 + rand(-0.2, 0.2);
    const d = rand(70, 150);
    s.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 30}px) scale(.3)`, opacity: 0 },
    ], { duration: 650, easing: 'ease-out', fill: 'forwards' });
  }
}

export function balloons(screen) {
  const quiet = calm();
  const layer = layerOn(screen, 'balloons');
  const W = layer.clientWidth || window.innerWidth;
  const n = quiet ? 5 : 10;
  const list = [];
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * W + rand(-W / n / 4, W / n / 4);
    const delay = quiet ? i * 120 : i % 3 === 1 ? ((i - 1) / 3) * 300 : rand(0, 450); // the poppers go one after the other
    list.push(balloon(layer, x, COLORS[i % COLORS.length], delay, quiet));
  }
  cheer.rise(0);
  cheer.rise(0.35);
  if (!quiet) {
    // three balloons pop on their own about mid-screen, one after the other
    list.filter((_, i) => i % 3 === 1).slice(0, 3).forEach((bal) => {
      cheer.pop(bal.popAt);
      setTimeout(() => { if (layer.isConnected) pop(layer, bal); }, bal.popAt * 1000);
    });
  }
  return run(layer, quiet ? 2900 : 2800);
}
