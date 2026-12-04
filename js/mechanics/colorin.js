// Dictated colouring: "Colorie le rond en rouge !" — tap the colour, then the shape.
// opts: shapes, colors
import { h, shuffle, pickOne, flash } from '../core/ui.js';
import { shapeSvg } from '../core/render.js';
import { word, bare, lang } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';

useStyle('colorin', `
.ci-shapes { display: flex; flex-wrap: wrap; justify-content: center; gap: clamp(14px, 3vw, 30px); }
.ci-shape { width: clamp(120px, 22vmin, 180px); aspect-ratio: 1; display: grid; place-items: center;
  background: #fff; border-radius: 28px; box-shadow: var(--shadow); }
.ci-shape .shape { width: 82%; }
.ci-shape svg g { transition: fill .25s; }
.ci-palette { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.ci-pot { width: clamp(72px, 12vmin, 96px); aspect-ratio: 1; border-radius: 50%; background: var(--c);
  border: 5px solid #fff; box-shadow: var(--shadow); transition: transform .15s; }
.ci-pot.white { border-color: #bdbdbd; }
.ci-pot.on { transform: scale(1.2); outline: 6px solid #ffb300; }
`);

const colorWord = (c) => (lang() === 'fr' ? bare(c.fr) : c.ja);

export async function round(ctx) {
  const o = ctx.opts;
  const shape = pickOne(o.shapes);
  const color = pickOne(o.colors);
  let chosen = null;

  const pots = o.colors.map((c) => {
    const pot = h('button', { class: `ci-pot${c.id === 'white' ? ' white' : ''}` });
    pot.style.setProperty('--c', c.hex);
    return pot;
  });
  const cards = shuffle(o.shapes).map((s) => {
    const card = h('button', { class: 'ci-shape' }, shapeSvg(s, '#ffffff', '#5d4037'));
    card.dataset.id = s.id;
    return card;
  });
  ctx.stage.append(h('div', { class: 'ci-shapes' }, ...cards), h('div', { class: 'ci-palette' }, ...pots));
  const targetCard = cards.find((c) => c.dataset.id === shape.id);
  const targetPot = pots[o.colors.indexOf(color)];
  ctx.hintTarget = targetPot;
  ctx.ask(() => phrase('colorIn', word(shape), colorWord(color)));

  o.colors.forEach((c, i) => pots[i].addEventListener('pointerdown', (e) => {
    e.preventDefault();
    chosen = c;
    pots.forEach((p) => p.classList.remove('on'));
    pots[i].classList.add('on');
    sfx.tap();
    ctx.say(colorWord(c));
    ctx.hintTarget = c === color ? targetCard : targetPot;
  }));

  await new Promise((resolve) => {
    let done = false;
    cards.forEach((card) => card.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (done) return;
      if (!chosen) { flash(targetPot.parentElement, 'bounce'); ctx.wrong(card); ctx.say(word(o.shapes.find((s) => s.id === card.dataset.id))); return; }
      if (card !== targetCard || chosen !== color) {
        ctx.wrong(card);
        ctx.say(word(o.shapes.find((s) => s.id === card.dataset.id)));
        return;
      }
      done = true;
      card.querySelector('g').setAttribute('fill', color.hex);
      await ctx.say(`${word(shape)}, ${colorWord(color)}`);
      await ctx.right(card);
      resolve();
    }));
  });
}
