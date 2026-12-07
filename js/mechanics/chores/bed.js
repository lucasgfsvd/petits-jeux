// Make the bed: a crumpled blanket and a pillow lie on the floor; drag each
// to its dashed outline on the bed and it lies there neatly. Big world: the
// teddy goes on the pillow last.
import { h, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw } from '../../data/words-chores.js';
import { chorePhrase } from '../../data/phrases-chores.js';
import { put, carry, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-bed', `
.ch-bedframe { position: absolute; left: 22%; top: 26%; width: 56%; height: 50%; }
.ch-bedframe .head { position: absolute; left: -3%; top: -12%; width: 10%; height: 92%; background: #8d6e63; border-radius: 30px 10px 10px 10px; }
.ch-bedframe .foot { position: absolute; right: -2%; top: 20%; width: 5%; height: 70%; background: #8d6e63; border-radius: 10px; }
.ch-bedframe .mat { position: absolute; left: 5%; right: 1%; top: 30%; height: 38%; background: #fff; border-radius: 14px; box-shadow: var(--shadow); }
.ch-bedframe .legs { position: absolute; left: 3%; right: 0; top: 66%; height: 22%; background: #a1887f; border-radius: 0 0 10px 10px; }
.ch-slot2 { position: absolute; border: 5px dashed rgba(0,0,0,.28); border-radius: 18px; display: grid; place-items: center; }
.ch-blanket { width: 100%; height: 100%; border-radius: 14px; background: repeating-linear-gradient(45deg, #7986cb 0 18px, #9fa8da 18px 36px); }
.ch-pillow { width: 100%; height: 100%; border-radius: 40%; background: radial-gradient(#fff, #e3f2fd); box-shadow: inset 0 -6px 0 #bbdefb; }
.ch-crumple { width: 22vmin; height: 15vmin; border-radius: 40% 30% 45% 35%; rotate: -14deg; }
.ch-crumple.small { width: 15vmin; height: 9vmin; rotate: 18deg; }
.ch-slot2.made { border-color: transparent; animation: bounce .5s; }
`);

export default {
  id: 'bed',
  icon: '🛏️',
  room: 'bedroom',
  by: 'family',
  async run({ ctx, room, big }) {
    const frame = speakable(h('div', { class: 'ch-bedframe' }, h('div', { class: 'legs' }), h('div', { class: 'head' }),
      h('div', { class: 'mat' }), h('div', { class: 'foot' })), word(cw.bed));
    room.append(frame);
    const slot = (l, t, w, hh) => {
      const s = h('div', { class: 'ch-slot2', style: { left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${hh}%` } });
      frame.append(s);
      return s;
    };
    const steps = [
      { w: cw.blanket, slot: slot(30, 22, 68, 52), make: () => h('div', { class: 'ch-blanket' }), loose: h('div', { class: 'ch-blanket ch-crumple' }), at: [14, 82] },
      { w: cw.pillow, slot: slot(7, 22, 20, 34), make: () => h('div', { class: 'ch-pillow' }), loose: h('div', { class: 'ch-pillow ch-crumple small' }), at: [88, 82] },
    ];
    if (big) steps.push({ w: cw.teddy, slot: slot(9, -14, 16, 36), make: () => h('span', { style: { fontSize: '11vmin' } }, cw.teddy.e), loose: cw.teddy.e, at: [88, 30] });
    const done = finished();
    let made = 0;
    const order = () => steps.find((s) => !s.done);

    steps.forEach((s) => {
      const el = put(room, s.loose, s.at[0], s.at[1], { size: 11 });
      s.el = el;
      carry(ctx, el, room, {
        say: () => word(s.w),
        targets: [s.slot, ...steps.map((x) => x.slot).filter((x) => x !== s.slot)],
        pad: 20,
        drop: async (target) => {
          if (target !== s.slot) {
            sfx.bad();
            flash(s.slot, 'hint', 1600);
            ctx.say(word(s.w));
            return false;
          }
          // the teddy waits until the blanket and pillow are in place
          if (s.w === cw.teddy && steps.some((x) => x !== s && !x.done)) {
            flash(order().el, 'hint', 1600);
            ctx.say(word(order().w));
            return false;
          }
          s.done = true;
          el.dataset.done = '1';
          el.classList.add('gone');
          s.slot.append(s.make());
          s.slot.classList.add('made');
          speakable(s.slot, word(s.w));
          choreSfx.plop();
          sparkle(s.slot, 8);
          ctx.say(word(s.w));
          made += 1;
          ctx.hintTarget = order()?.el || null;
          if (made === steps.length) {
            await sleep(700);
            await ctx.say(chorePhrase('bedDone'));
            done.resolve();
          }
          return true;
        },
      });
    });
    ctx.hintTarget = steps[0].el;
    ctx.ask(() => chorePhrase(big ? 'bedBig' : 'bed'));
    await done.p;
  },
};
