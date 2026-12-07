// Toy: the kart race. Choose a track by its picture (beach, snow, town,
// space), choose a kart by its colour, then drive: the kart goes by itself,
// holding the left or right half of the screen turns it. Laps and places are
// said aloud, then a podium. Again and again. opts.world: 'small' | 'big'
// (how much the steering helps, how many laps). Pieces in ./kart/.
import { h, shuffle } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { kartPhrase } from '../data/phrases-kart.js';
import { sports } from './sports/sounds.js';
import { runRace } from './kart/race.js';
import { pickTrack, pickKart, podium, KARTS } from './kart/menus.js';

useStyle('kart', `
.kart-wrap { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); background: #333; }
.kart-canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.kart-hud { position: absolute; top: 12px; font-size: 36px; font-weight: 800; background: rgba(255,255,255,.88); border-radius: 18px; padding: 4px 16px; }
.kart-hud.left { left: 12px; } .kart-hud.right { right: 12px; }
.kart-hud.mid { left: 50%; translate: -50% 0; font-size: 46px; padding: 0 14px; }
.kart-big { position: absolute; inset: 0; display: grid; place-items: center; font-size: min(30vw, 34vh); font-weight: 900; color: #fff;
  -webkit-text-stroke: 8px #e53935; pointer-events: none; }
.kart-pad { position: absolute; bottom: 16px; width: 22%; height: 34%; display: grid; place-items: center; font-size: 70px;
  border-radius: 32px; background: rgba(255,255,255,.22); border: 5px solid rgba(255,255,255,.55); pointer-events: none; transition: transform .1s, background .1s; }
.kart-pad.left { left: 16px; } .kart-pad.right { right: 16px; }
.kart-pad.on { background: rgba(255,235,59,.6); transform: scale(1.08); }
.kart-tracks { display: grid; grid-template-columns: repeat(2, minmax(200px, 330px)); gap: 22px; justify-content: center; align-content: center; flex: 1; }
.kart-track { position: relative; aspect-ratio: 10 / 7; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); padding: 0; }
.kart-track .kart-map { width: 100%; height: 100%; display: block; }
.kart-track .icon { position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(60px, 11vmin, 100px); }
.kart-pick { display: grid; grid-template-columns: repeat(3, minmax(110px, 180px)); gap: 20px; justify-content: center; align-content: center; flex: 1; }
.kart-driver { aspect-ratio: 1; border-radius: 32px; font-size: clamp(60px, 11vmin, 100px); box-shadow: var(--shadow); border: 6px solid #fff; }
.kart-podium { display: flex; align-items: flex-end; justify-content: center; gap: 12px; height: 62%; width: 100%; }
.kart-step { width: clamp(110px, 20vmin, 170px); border-radius: 18px 18px 0 0; display: flex; flex-direction: column; align-items: center;
  justify-content: space-between; padding-bottom: 8px; font-size: 44px; font-weight: 800; color: #fff; }
.kart-step .who { font-size: clamp(54px, 10vmin, 90px); margin-top: -0.9em; border-radius: 30%; padding: 6px 12px; border: 5px solid #fff; }
.kart-step.me .who { animation: bounce .6s infinite alternate; }
.kart-again { display: flex; gap: 24px; }
.kart-again button { font-size: 56px; width: 120px; height: 96px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
`);

export async function round(ctx) {
  const world = ctx.opts.world || 'small';
  let theme = await pickTrack(ctx);
  if (!ctx.alive) return;
  const me = await pickKart(ctx);
  for (;;) {
    if (!ctx.alive) return;
    const wrap = h('div', { class: 'kart-wrap' });
    ctx.stage.replaceChildren(wrap);
    const rivals = shuffle(KARTS.filter((k) => k !== me)).slice(0, 3);
    const res = await runRace(ctx, wrap, { theme, me, rivals, world });
    if (!res || !ctx.alive) return;
    sports.whistle();
    await ctx.say(kartPhrase('finish'));
    if (!ctx.alive) return;
    const next = await podium(ctx, res.order.find((k) => k.id === me.id), res);
    if (!ctx.alive) return;
    if (next === 'track') theme = await pickTrack(ctx);
    else ctx.say(kartPhrase('again'));
  }
}
