// 🦛 The hungry hippo: its big mouth is the hoop. It opens and shuts; throw
// fruit in while it is open (each fruit named aloud). A shut mouth bounces
// the fruit off its nose. Five fruits and it is full.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sportsPhrase, sportsWords } from '../../data/phrases-sports.js';
import { fruits } from '../../data/words-food.js';
import { funny } from '../sports/funny.js';
import { buildCourt } from './court.js';
import { playThrows } from './throw.js';

useStyle('bb-hippo', `
.hp { position: absolute; left: 50%; top: 6%; width: 36%; height: 44%; transform: translateX(-50%); z-index: 2; }
.hp-head { position: absolute; left: 10%; right: 10%; top: 0; height: 46%; background: #9575cd; border-radius: 50% 50% 40% 40%; border: 5px solid #5e35b1; z-index: 2; }
.hp-eye { position: absolute; top: 18%; width: 16%; aspect-ratio: 1; background: #fff; border-radius: 50%; border: 4px solid #5e35b1; }
.hp-eye::after { content: ''; position: absolute; left: 30%; top: 30%; width: 45%; height: 45%; background: #222; border-radius: 50%; }
.hp-ear { position: absolute; top: -8%; width: 14%; height: 22%; background: #9575cd; border: 5px solid #5e35b1; border-radius: 50%; }
.hp-nose { position: absolute; bottom: 10%; width: 8%; height: 14%; background: #5e35b1; border-radius: 50%; }
.hp-mouth { position: absolute; left: 14%; right: 14%; top: 40%; height: 30%; background: #c2185b; border-radius: 0 0 50% 50%; border: 5px solid #5e35b1; z-index: 1;
  box-shadow: inset 0 10px 0 #fff; transition: height .25s; }
.hp-jaw { position: absolute; left: 10%; right: 10%; top: 66%; height: 22%; background: #9575cd; border: 5px solid #5e35b1; border-radius: 10% 10% 50% 50%; z-index: 2; transition: top .25s; }
.hp.shut .hp-mouth { height: 4%; } .hp.shut .hp-jaw { top: 42%; }
.hp.munch .hp-jaw { animation: hp-munch .2s 4 alternate; }
@keyframes hp-munch { to { top: 46%; } }
`);

export function hippo(ctx, team) {
  const mouth = h('div', { class: 'hp-mouth' });
  const el = speakable(h('div', { class: 'hp' },
    h('div', { class: 'hp-head' }, h('div', { class: 'hp-ear', style: { left: '8%' } }), h('div', { class: 'hp-ear', style: { right: '8%' } }),
      h('div', { class: 'hp-eye', style: { left: '22%' } }), h('div', { class: 'hp-eye', style: { right: '22%' } }),
      h('div', { class: 'hp-nose', style: { left: '36%' } }), h('div', { class: 'hp-nose', style: { right: '36%' } })),
    mouth, h('div', { class: 'hp-jaw' })), () => word(sportsWords.hippo));
  // the mouth is the "hoop": its centre and opening
  const hoop = { el, net: mouth, x: 0.5, w: 0.3, rimY: 0.06 + 0.44 * 0.5 };
  const c = buildCourt({ hoops: [hoop], ball: '🍎', team });
  c.court.querySelector('.bb-hoop')?.remove();
  ctx.stage.append(c.court);
  ctx.ask(() => sportsPhrase('hippoAsk'));

  let open = true;
  const shutMs = ctx.lv([700, 1000, 1300]);
  const cycle = () => {
    if (!ctx.alive) return;
    open = !open;
    el.classList.toggle('shut', !open);
    setTimeout(cycle, open ? 2400 : shutMs);
  };
  setTimeout(cycle, 3000);

  let fruit = null;
  return playThrows(ctx, c, {
    tol: ctx.lv([0.16, 0.14, 0.12]),
    kinds: ['wind', 'boing', 'monkey'],
    nextBall: () => {
      fruit = pickOne(fruits.filter((f) => f.e && f !== fruit));
      c.ballEmoji = fruit.e;
      c.ball.textContent = fruit.e;
      return fruit;
    },
    accept: () => open,
    onIn: () => {
      funny.munch();
      el.classList.remove('munch');
      void el.offsetWidth;
      el.classList.add('munch');
      c.ball.style.visibility = 'hidden';
      setTimeout(() => { c.ball.style.visibility = ''; }, 900);
      return ctx.say(sportsPhrase('yum', word(fruit)));
    },
    onOut: (_, aimOk) => {
      if (!aimOk) return ctx.say(sportsPhrase('rim'));
      funny.boing();
      return ctx.say(sportsPhrase('shut'));
    },
  }).done.then(() => { funny.munch(); return ctx.say(sportsPhrase('full')); });
}
