// "How do you want to play?": a row of big picture tiles, one per way to play
// a game. Touching a tile says its name and starts it. The tile after the
// last one played bounces, so tapping the bouncing one rotates through them all.
// modes: [{ id, pic: '⚽🧤' (emoji drawn big), name: { fr, ja } }]
import { h } from './ui.js';
import { useStyle } from './style.js';
import { sfx } from './sfx.js';
import { word } from './i18n.js';

useStyle('modes', `
.modes { display: flex; flex-wrap: wrap; gap: clamp(12px, 2.4vmin, 24px); justify-content: center; align-content: center; flex: 1; padding: 8px; }
.mode-tile { width: clamp(150px, 26vmin, 220px); aspect-ratio: 1; border-radius: 32px; background: #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; font-size: clamp(46px, 9vmin, 84px); line-height: 1.05; padding: 8px; text-align: center; }
.mode-tile.next { animation: bounce .7s infinite alternate; outline: 6px solid #ffd54f; }
.mode-tile:active { transform: scale(.94); }
`);

/** Show the tiles; resolves with the chosen mode. ctx.lastMode remembers it. */
export function pickMode(ctx, modes, prompt, colors = []) {
  return new Promise((resolve) => {
    const i = modes.findIndex((m) => m.id === ctx.lastMode);
    const next = modes[(i + 1) % modes.length];
    let done = false;
    const tiles = modes.map((m, k) => {
      const t = h('button', { class: `mode-tile${m === next ? ' next' : ''}`, style: { background: colors[k] || '#fff' } }, m.pic);
      if (m === next) ctx.hintTarget = t;
      t.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done) return;
        done = true;
        sfx.tap();
        t.classList.add('right');
        ctx.lastMode = m.id;
        await ctx.say(word(m.name));
        ctx.stage.replaceChildren();
        resolve(m);
      });
      return t;
    });
    ctx.stage.append(h('div', { class: 'modes' }, ...tiles));
    ctx.ask(prompt);
  });
}
