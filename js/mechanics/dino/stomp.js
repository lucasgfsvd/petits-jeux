// 🏁 Stomping race: tap the two big feet as fast as you like; every stomp
// shakes the ground and is counted aloud, and your dinosaur runs to the flag.
// The other dinosaur is slower and may trip over. You always get there first.
import { h, sleep, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { confetti } from '../../core/celebrate.js';
import { numbers } from '../../data/basics.js';
import { dinosaurs } from '../../data/fun-things.js';
import { dinoPhrase, dinoWords } from '../../data/phrases-dino.js';
import { funny } from '../sports/funny.js';
import { dinoPicture } from './draw.js';
import { roar } from './roar.js';

useStyle('dino-stomp', `
.ds-track { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#ffcc80 0 30%, #a1887f 30% 64%, #8d6e63 64%); }
.ds-track.shake { animation: ds-shake .18s; }
@keyframes ds-shake { 30% { transform: translate(-4px, 3px); } 70% { transform: translate(4px, -2px); } }
.ds-runner { position: absolute; width: 17%; transform: translate(-50%, -100%); transition: left .25s ease-out; display: grid; place-items: center; }
.ds-runner .dino-pic.emo { font-size: min(11vw, 17vh); transform: scaleX(-1); }
.ds-runner.step { animation: ds-step .25s; }
@keyframes ds-step { 50% { transform: translate(-50%, -112%); } }
.ds-runner.tripped { transform: translate(-50%, -70%) rotate(80deg); transition: transform .3s, left .25s; }
.ds-flag { position: absolute; left: 92%; top: 30%; height: 64%; border-left: 8px dashed #fff; font-size: clamp(44px, 8vmin, 72px); }
.ds-feet { display: flex; align-self: stretch; justify-content: space-around; padding: 10px 0 4px; }
.ds-foot { font-size: clamp(64px, 12vmin, 110px); width: 38%; height: clamp(90px, 17vmin, 150px); border-radius: 30px; background: #fff; box-shadow: var(--shadow); }
.ds-foot:active { transform: scale(.92); background: #ffe082; }
`);

const X0 = 10;
const X1 = 88;

export function stomp(ctx) {
  const steps = ctx.lv([8, 10, 10]);
  const [mine, other] = shuffle(dinosaurs.filter((d) => d.id !== 'ptero'));
  const runner = (d, top) => speakable(h('div', { class: 'ds-runner', style: { left: `${X0}%`, top: `${top}%` } }, dinoPicture(d)), () => word(d));
  const rival = runner(other, 58);
  const me = runner(mine, 94);
  const flag = speakable(h('div', { class: 'ds-flag' }, '🏁'), () => word(dinoWords.flag));
  const track = h('div', { class: 'ds-track' }, flag, rival, me);
  const feet = ['scaleX(-1)', 'none'].map((t) => {
    const b = h('button', { class: 'ds-foot' }, h('span', { style: { display: 'inline-block', transform: t } }, '🦶'));
    return b;
  });
  ctx.stage.append(track, h('div', { class: 'ds-feet' }, ...feet));
  ctx.hintTarget = feet[1];
  ctx.ask(() => dinoPhrase('stompAsk'));

  let pos = 0;
  let rpos = 0;
  let done = false;
  const place = (el, p) => { el.style.left = `${X0 + ((X1 - X0) * p) / steps}%`; };

  // the rival plods along, trips once, and never passes the last step
  let tripped = false;
  const plod = async () => {
    await sleep(2200);
    while (ctx.alive && !done) {
      if (rpos < steps - 1) {
        rpos += 1;
        place(rival, rpos);
        rival.classList.remove('step');
        void rival.offsetWidth;
        rival.classList.add('step');
      }
      if (!tripped && rpos >= steps / 2 && Math.random() < 0.5) {
        tripped = true;
        rival.classList.add('tripped');
        funny.slide();
        setTimeout(funny.thud, 350);
        ctx.say(dinoPhrase('trip'));
        await sleep(2600);
        rival.classList.remove('tripped');
      }
      await sleep(ctx.lv([1700, 1300, 1100]));
    }
  };
  plod();

  return new Promise((resolve) => {
    for (const f of feet) {
      f.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done) return;
        pos += 1;
        place(me, pos);
        me.classList.remove('step');
        void me.offsetWidth;
        me.classList.add('step');
        track.classList.remove('shake');
        void track.offsetWidth;
        track.classList.add('shake');
        funny.thud();
        if (pos < steps) { ctx.say(word(numbers[pos])); return; }
        done = true;
        roar(mine.roar);
        confetti(40);
        await ctx.say(dinoPhrase('stompWin', word(mine)));
        await sleep(500);
        resolve();
      });
    }
  });
}
