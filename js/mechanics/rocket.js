// 🚀 Rocket, two ways to play (no menu: the next way starts at once, the
// corner button changes it, core/modes.js). The trip: build it (4 parts), the
// astronaut gets in, fill the tank, press the big button, count down 10 → 0
// out loud, fly through the clouds into space, touch the planets and friends.
// The stars (rocket/stars.js): fly the rocket onto drifting stars. Both end
// flying home and landing.
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { playWay } from '../core/modes.js';
import { funPhrase, rocketWays } from '../data/phrases-fun.js';
import { buildRocket } from './rocket/build.js';
import { countdownAndLaunch, visitSpace, land } from './rocket/flight.js';
import { catchStars } from './rocket/stars.js';

useStyle('rocket', `
.rk-scene { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#81d4fa 0 84%, #7cb342 84%); transition: background 2.4s; }
.rk-scene.to-space, .rk-scene.in-space { background: linear-gradient(#0d1b4c 0 84%, #0d1b4c 84%); }
.rk-scene.in-space { background: radial-gradient(#fff 1px, transparent 2px) 0 0/60px 60px, radial-gradient(#fff9c4 1px, transparent 2px) 30px 30px/90px 90px, #0d1b4c; }
.rk-pad { position: absolute; left: 50%; bottom: 13%; width: 180px; height: 16px; transform: translateX(-50%); background: #546e7a; border-radius: 6px; }
.rk-tower { position: absolute; left: calc(50% + 80px); bottom: 15%; width: 22px; height: 46%; background: repeating-linear-gradient(45deg, #ef6c00 0 10px, #ffb74d 10px 20px); border-radius: 4px; }
.rk-rocket { position: absolute; left: 50%; bottom: 15%; transform: translateX(-50%); display: flex; flex-direction: column; width: clamp(84px, 12vmin, 120px); z-index: 2; }
.rk-slot { opacity: .18; filter: grayscale(1); } .rk-slot svg, .rk-part svg { width: 100%; height: auto; display: block; }
.rk-part.loose { position: absolute; translate: -50% -50%; width: clamp(110px, 15vmin, 140px); min-height: 92px; display: grid; place-items: center; z-index: 3; }
.rk-part.loose:not(.busy) { animation: rk-glow 1.6s ease-in-out infinite; }
@keyframes rk-glow { 50% { scale: 1.12; filter: drop-shadow(0 0 12px #fff59d); } }
.rk-astro { position: absolute; left: 18%; bottom: 16%; font-size: clamp(60px, 10vmin, 96px); line-height: 1; transition: left 1.1s, bottom 1.1s, opacity 1.1s; }
.rk-astro.walk-in { left: 48%; bottom: 40%; opacity: 0; }
.rk-gauge { position: absolute; left: calc(50% - 120px); bottom: 16%; width: 34px; height: 40%; border: 4px solid #37474f; border-radius: 12px; background: #fff; overflow: hidden; display: flex; align-items: flex-end; }
.rk-fill { width: 100%; height: 0; background: linear-gradient(#ffeb3b, #ff9800); transition: height .3s; }
.rk-pump, .rk-go, .rk-home { position: absolute; border-radius: 50%; box-shadow: var(--shadow); line-height: 1; }
.rk-pump { left: 14%; bottom: 18%; font-size: 64px; width: 120px; height: 120px; background: #fff; }
.rk-pump.press { animation: bounce .3s; }
.rk-go { right: 12%; bottom: 18%; font-size: 64px; width: 150px; height: 150px; background: radial-gradient(#ff5252, #c62828); border: 8px solid #fff; animation: hint 1.2s infinite; }
.rk-count { position: absolute; left: 50%; top: 26%; translate: -50% -50%; font-size: min(28vw, 30vh); font-weight: 900; color: #fff; -webkit-text-stroke: 6px #e53935; }
.rk-count.pulse { animation: bounce .5s; }
.rk-rocket.shake { animation: rk-shake .2s infinite; }
@keyframes rk-shake { 25% { rotate: -2deg; } 75% { rotate: 2deg; } }
.rk-rocket.launch { transition: bottom 2.4s ease-in; bottom: 130%; }
.rk-rocket.floating { bottom: 32%; transition: none; animation: rk-bob 2.4s ease-in-out infinite; }
@keyframes rk-bob { 50% { translate: 0 -14px; rotate: 3deg; } }
.rk-rocket.landing { animation: rk-land 2.5s ease-out; }
@keyframes rk-land { from { bottom: 110%; } to { bottom: 15%; } }
.rk-smoke { position: absolute; bottom: 10%; font-size: 54px; animation: rk-puff 1.4s ease-out forwards; }
@keyframes rk-puff { to { transform: translateY(-40px) scale(2); opacity: 0; } }
.rk-cloud { position: absolute; top: -20%; font-size: 90px; animation: rk-cloud 1.6s linear forwards; }
@keyframes rk-cloud { to { top: 120%; } }
.rk-thing { position: absolute; translate: -50% -50%; font-size: clamp(56px, 10vmin, 92px); line-height: 1; }
.rk-thing.hop { animation: bounce .5s; }
.rk-home { right: 3%; bottom: 4%; font-size: 64px; width: 110px; height: 110px; background: #fff; }
.rk-home.ready { animation: hint 1.2s infinite; }
`);

/** Build, launch, visit space; resolves with the rocket to land (or nothing when closed). */
async function trip(ctx, scene) {
  ctx.ask(() => funPhrase('build'));
  const rocket = await buildRocket(ctx, scene);
  if (!ctx.alive) return null;
  await countdownAndLaunch(ctx, scene, rocket);
  if (!ctx.alive) return null;
  await visitSpace(ctx, scene, rocket);
  return rocket;
}

const PLAY = { trip, stars: catchStars };

export async function round(ctx) {
  const way = playWay(ctx, rocketWays, { key: 'way', colors: ['#bbdefb', '#fff9c4'] });
  const scene = h('div', { class: 'rk-scene' });
  ctx.stage.append(scene);
  const rocket = await PLAY[way.id](ctx, scene);
  if (!ctx.alive || !rocket) return;
  await land(ctx, scene, rocket);
  await ctx.right(null);
}
