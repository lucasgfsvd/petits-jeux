// Ballet: a music-box waltz plays on a stage; a pose button glows and its
// name is called out — touching it makes the ballerina do it. Any button
// makes her dance (no wrong moves); 5 asked poses = a bow and applause.
// opts.ring (5-year-old): a shrinking ring shows when to touch ("Parfait !").
import { h, sleep, flash, pickOne } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { lang } from '../core/i18n.js';
import { get } from '../core/store.js';
import { sparkle, confetti } from '../core/celebrate.js';
import { poses } from '../data/ballet.js';
import { makePhrase } from '../data/phrases-make.js';
import { makeFigure } from './dressup/figure.js';
import { startMusic, applause, WALTZ } from './ballet/music.js';

useStyle('ballet', `
.game.ballet .stage { padding-top: 0; gap: 12px; }
.bl-stage { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; min-height: 0;
  background: radial-gradient(ellipse at 50% 30%, #fff8e1 0 18%, #ffe0b2 30%, #3e2723 75%); }
.bl-stage::before, .bl-stage::after { content: ''; position: absolute; top: 0; bottom: 0; width: 15%; z-index: 2;
  background: repeating-linear-gradient(90deg, #b71c1c 0 18px, #d32f2f 18px 30px); }
.bl-stage::before { left: 0; border-radius: 0 0 60% 0; } .bl-stage::after { right: 0; border-radius: 0 0 0 60%; }
.bl-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 18%; background: linear-gradient(#a1887f, #6d4c41); }
.bl-dancer { position: absolute; left: 50%; bottom: 7%; height: 84%; transform: translateX(-50%); perspective: 600px; }
.bl-dancer .figure-wrap { height: 100%; transition: transform .4s ease-in-out; }
.p-pirouette .figure-wrap { animation: bl-spin 1s ease-in-out; }
.p-pirouette .arm-l, .p-bras .arm-l { transform: rotate(160deg); } .p-pirouette .arm-r, .p-bras .arm-r { transform: rotate(-160deg); }
@keyframes bl-spin { to { transform: rotateY(360deg); } }
.p-saut .figure-wrap { animation: bl-jump .9s ease-in-out; }
.p-saut .leg-l { transform: rotate(24deg); } .p-saut .leg-r { transform: rotate(-24deg); }
.p-saut .arm-l { transform: rotate(110deg); } .p-saut .arm-r { transform: rotate(-110deg); }
@keyframes bl-jump { 45% { transform: translateY(-20%); } }
.p-arabesque .leg-r { transform: rotate(-80deg); } .p-arabesque .arm-l { transform: rotate(125deg); } .p-arabesque .arm-r { transform: rotate(-75deg); }
.p-arabesque .figure-wrap { transform: rotate(-5deg); }
.p-plie .figure-wrap { transform: translateY(5%) scaleY(.92); }
.p-plie .leg-l { transform: rotate(14deg); } .p-plie .leg-r { transform: rotate(-14deg); }
.p-plie .arm-l { transform: rotate(35deg); } .p-plie .arm-r { transform: rotate(-35deg); }
.p-bow .figure-wrap { transform: translateY(6%) rotate(4deg) scale(.96); } .p-bow .arm-r { transform: rotate(-50deg); }
.bl-poses { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; }
.bl-pose { position: relative; font-size: 50px; width: 104px; height: 104px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); }
.bl-pose.call { background: #fff59d; animation: hint 1s ease-in-out infinite; }
.bl-ring { position: absolute; inset: -40px; border-radius: 50%; border: 6px solid #ff4081; pointer-events: none; animation: bl-ring var(--t) linear forwards; }
@keyframes bl-ring { to { inset: -2px; opacity: .2; } }
`);

const BALLERINA = { top: 'leotard', bottom: 'tutu-pink', shoes: 'slippers', hat: 'tiara' };

export async function round(ctx) {
  const mine = get('dressLook');
  const look = { skin: mine?.skin || '#f1c27d', hair: { color: mine?.hair?.color || '#6d4c41', style: 'bun' }, wear: { ...BALLERINA } };
  const fig = makeFigure(look);
  const dancer = h('div', { class: 'bl-dancer' }, fig);
  const stageEl = h('div', { class: 'bl-stage' }, h('div', { class: 'bl-floor' }), dancer);
  const dance = (id) => {
    dancer.className = 'bl-dancer';
    void dancer.offsetWidth;
    dancer.classList.add(`p-${id}`);
    clearTimeout(dancer._t);
    dancer._t = setTimeout(() => dancer.classList.remove(`p-${id}`), 1300);
  };

  let resolveTap = null;
  const btns = poses.map((p) => {
    const b = h('button', { class: 'bl-pose', 'aria-label': p.id }, p.icon);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dance(p.id);
      if (resolveTap) resolveTap(p, b);
      else { sfx.tap(); ctx.say(p[lang()]); }
    });
    return b;
  });
  ctx.stage.replaceChildren(stageEl, h('div', { class: 'bl-poses' }, ...btns));
  const stop = startMusic(ctx, WALTZ);
  ctx.ask(() => makePhrase('balletIntro'));
  await sleep(3500);

  let last = null;
  for (let done = 0; done < 5 && ctx.alive;) {
    const p = pickOne(poses.filter((x) => x !== last));
    last = p;
    const btn = btns[poses.indexOf(p)];
    btn.classList.add('call');
    ctx.hintTarget = btn;
    const ringMs = ctx.opts.ring ? 2600 : 0;
    let ring = null;
    if (ringMs) { ring = h('span', { class: 'bl-ring', style: { '--t': `${ringMs}ms` } }); btn.append(ring); }
    const calledAt = Date.now();
    ctx.ask(() => p[lang()]);
    const ok = await new Promise((res) => {
      resolveTap = (tapped, b) => {
        if (tapped !== p) { sfx.tap(); flash(btn, 'bounce', 500); return; }
        resolveTap = null;
        res(Date.now() - calledAt <= ringMs + 400 ? 'perfect' : 'good');
        sparkle(b, 10);
      };
    });
    btn.classList.remove('call');
    ring?.remove();
    sfx.good();
    sparkle(fig, 12);
    ctx.say(makePhrase(ok === 'perfect' && ringMs ? 'perfect' : 'good'));
    done += 1;
    await sleep(1800);
  }
  if (!ctx.alive) { stop(); return; }
  dance('bow');
  applause();
  confetti(30);
  await ctx.say(makePhrase('bow'));
  await sleep(800);
  stop();
}
