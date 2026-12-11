// The kitchen: a wall with a window, the table the parent sits behind, the
// child's tray on the table (what was given this star piles up there), the
// parent's picture bubble (what they answer, as pictures, so it reads with
// the sound off) and the row where the child's request bubbles go.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { apSfx } from './sounds.js';

useStyle('askplease-scene', `
.game.askplease .stage { padding-top: 0; }
.ap-room { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#fff4dc 0 60%, transparent 60%), repeating-linear-gradient(90deg, #ffe7b8 0 46px, #ffefc9 46px 92px); }
.ap-window { position: absolute; left: 6%; top: 7%; width: clamp(110px, 20vmin, 180px); aspect-ratio: 1.1; border-radius: 16px;
  background: linear-gradient(#b3e5fc, #e1f5fe); border: 10px solid #fff; box-shadow: 0 4px 0 rgba(0,0,0,.08); pointer-events: none; }
.ap-window::before { content: '☀️'; position: absolute; right: 10%; top: 8%; font-size: clamp(26px, 5vmin, 42px); }
.ap-window::after { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 8px; margin-left: -4px; background: #fff; }
.ap-shelf { position: absolute; left: 4%; top: 40%; font-size: clamp(30px, 6vmin, 48px); letter-spacing: 6px; padding: 0 8px 4px;
  border-bottom: 10px solid #bc8a5f; pointer-events: none; }
.ap-table { position: absolute; left: 0; right: 0; bottom: 0; height: 40%; z-index: 3; pointer-events: none;
  background: linear-gradient(#e7a86b 0 14px, #d3965c 14px 22px, #f6d7b0 22px); }
.ap-tray { position: absolute; right: 3%; bottom: 41%; z-index: 4; min-width: clamp(120px, 20vmin, 190px); height: clamp(54px, 9vmin, 78px);
  border-radius: 50%; background: radial-gradient(#fff 55%, #e0e0e0 56%); box-shadow: 0 4px 0 rgba(0,0,0,.12);
  display: flex; align-items: flex-end; justify-content: center; padding: 0 10px; pointer-events: none; }
.ap-tray span { font-size: clamp(34px, 6.5vmin, 54px); line-height: 1; margin: 0 -4px 30%; }
.ap-say { position: absolute; left: calc(50% + clamp(120px, 23vmin, 190px)); top: 6%; z-index: 5; min-width: 110px; min-height: 96px;
  padding: 8px 16px; border-radius: 40px; background: #fff; box-shadow: var(--shadow); border: 5px solid #ffcc80;
  display: flex; align-items: center; justify-content: center; gap: 6px; font-size: clamp(44px, 8vmin, 66px); line-height: 1;
  pointer-events: none; opacity: 0; transform: scale(.4); transition: opacity .25s, transform .25s; }
.ap-say::after { content: ''; position: absolute; left: -14px; bottom: 16px; border: 14px solid transparent; border-right-color: #fff; border-left: 0; }
.ap-say.show { opacity: 1; transform: scale(1); }
.ap-say .no { position: relative; }
.ap-say .no::after { content: '❌'; position: absolute; inset: 0; display: grid; place-items: center; font-size: .7em; }
.ap-asks { position: absolute; left: 0; right: 0; bottom: 4%; z-index: 5; display: flex; justify-content: center; align-items: flex-end;
  gap: clamp(16px, 4vmin, 40px); padding-right: clamp(0px, 8vw, 120px); }
.ap-fly { position: absolute; z-index: 8; pointer-events: none; font-size: clamp(60px, 11vmin, 96px); line-height: 1; transform: translate(-50%, -50%); }
`);

/** Draw the room for one round. got: what was given earlier this star. */
export function drawScene(ctx, parent, got) {
  const tray = h('div', { class: 'ap-tray' }, ...got.map((e) => h('span', {}, e)));
  const say = h('div', { class: 'ap-say' });
  const asks = h('div', { class: 'ap-asks' });
  const room = h('div', { class: 'ap-room' },
    h('div', { class: 'ap-window' }), h('div', { class: 'ap-shelf' }, '🫖🍯🪴'),
    parent.el, say, h('div', { class: 'ap-table' }), tray, asks);
  ctx.stage.replaceChildren(room);
  return { room, tray, say, asks };
}

/** The parent's picture bubble: pictures (strings or nodes), or nothing to hide it. */
export function showSay(scene, ...pics) {
  scene.say.classList.toggle('show', pics.length > 0);
  if (pics.length) scene.say.replaceChildren(...pics.map((p) => (typeof p === 'string' ? h('span', {}, p) : p)));
}

/** A picture crossed out (the silly answer: not for the cat!). */
export const notThis = (pic) => h('span', { class: 'no' }, pic);

const centreIn = (room, el) => {
  const r = room.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2 - r.left, y: b.top + b.height / 2 - r.top };
};

/** The gift flies from the parent's hands to the child's tray, in an arc. */
export async function flyGift(scene, parent, pic) {
  const { room, tray } = scene;
  const a = centreIn(room, parent.el);
  a.y += parent.el.getBoundingClientRect().height * 0.3;
  const b = centreIn(room, tray);
  const el = h('span', { class: 'ap-fly', style: { left: `${a.x}px`, top: `${a.y}px` } }, pic);
  room.append(el);
  apSfx.fly();
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  await el.animate([
    { translate: '0 0', scale: 0.4 },
    { translate: '0 -40px', scale: 1.3, offset: 0.25 },
    { translate: `${dx * 0.6}px ${dy * 0.6 - 120}px`, scale: 1.2, offset: 0.65 },
    { translate: `${dx}px ${dy - 20}px`, scale: 0.8 },
  ], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
  el.remove();
  tray.append(h('span', {}, pic));
  await sleep(150);
}
