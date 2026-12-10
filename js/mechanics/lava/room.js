// The cosy room, drawn here in CSS and emoji: a striped wall with a window,
// a frame and a plant, a wooden floor, a rug, and the things to climb on
// (sofa, chair, cushions, a stool, books, the toy box). Each thing to climb
// on is a SPOT: an outer box placed by its centre (it may drift), a body that
// wobbles or sinks (lava/path.js), and seats where an animal stands — the
// animal rides along with whatever its spot does.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('lava-room', `
.game.lava .stage { padding-top: 0; }
.lava-room { position: relative; flex: 1; align-self: stretch; min-height: 0; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: repeating-linear-gradient(90deg, #fff3e0 0 46px, #ffe9cc 46px 92px); }
.lava-room::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 3%; background: #c58b5a; z-index: 1; }
.lava-floor { position: absolute; left: 0; right: 0; top: 52%; bottom: 0; pointer-events: none;
  background: repeating-linear-gradient(90deg, #e2b583 0 9%, #d6a570 9% 9.4%, #e8bd8d 9.4% 18%, #d6a570 18% 18.4%); }
.lava-room.alarm { animation: lava-alarm .5s ease-in-out 5 alternate; }
@keyframes lava-alarm { to { box-shadow: inset 0 0 0 14px rgba(255,112,67,.55), var(--shadow); } }
.lava-deco { position: absolute; pointer-events: none; line-height: 1; }
.lava-window { left: 38%; top: 8%; width: 17%; aspect-ratio: 1.2; border: 9px solid #fff; border-radius: 16px; box-shadow: var(--shadow);
  background: radial-gradient(circle at 70% 30%, #fff59d 0 12%, transparent 13%), linear-gradient(#81d4fa, #e1f5fe);
  background-color: #b3e5fc; }
.lava-window::after { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 7px; margin-left: -3px; background: #fff; }
.lava-frame { left: 66%; top: 12%; width: 9%; aspect-ratio: .9; border: 8px solid #a1887f; border-radius: 6px; background: #fffde7;
  display: grid; place-items: center; font-size: clamp(30px, 5vmin, 48px); }
.lava-plant { left: 4%; top: 28%; font-size: clamp(56px, 10vmin, 96px); }
.lava-lamp { left: 90%; top: 22%; font-size: clamp(44px, 7vmin, 70px); }
.lava-spot { position: absolute; transform: translate(-50%, -50%); z-index: 3; min-width: 100px; min-height: 92px; display: grid; place-items: center; }
.lava-spot.held { z-index: 6; }
.lava-spot.drift { animation: lava-drift 2.6s ease-in-out infinite alternate; }
@keyframes lava-drift { from { translate: -4vmin 0; } to { translate: 4vmin 0; } }
.lava-body { position: relative; width: 100%; height: 100%; display: grid; place-items: center; }
.lava-seat { position: absolute; left: 50%; top: var(--seat, 30%); width: 0; height: 0; }
.lava-emo { font-size: var(--size); line-height: 1; pointer-events: none; }
.lava-cushion { width: 86%; height: 58%; border-radius: 30% / 40%; background: var(--c, #f48fb1);
  box-shadow: inset 0 -10px 0 rgba(0,0,0,.14), 0 6px 0 rgba(0,0,0,.12); position: relative; }
.lava-cushion::after { content: ''; position: absolute; left: 50%; top: 50%; width: 14%; aspect-ratio: 1; border-radius: 50%;
  transform: translate(-50%, -50%); background: rgba(255,255,255,.7); }
.lava-stool { width: 70%; height: 70%; border-radius: 50% / 22%; background: linear-gradient(#ffb74d 0 30%, #fb8c00 30%);
  box-shadow: 0 6px 0 rgba(0,0,0,.12); }
.lava-box { position: relative; width: 92%; height: 66%; margin-top: 24%; border-radius: 12px; background: #ef5350;
  box-shadow: inset 0 -12px 0 rgba(0,0,0,.15), 0 6px 0 rgba(0,0,0,.12); border-top: 12px solid #c62828; }
.lava-box::before { content: '★'; position: absolute; inset: 0; display: grid; place-items: center; color: #ffeb3b; font-size: 2.2em; }
.lava-peek { position: absolute; left: 14%; top: -42%; font-size: var(--size); line-height: 1; }
.lava-treat { position: absolute; right: -6%; top: -46%; font-size: calc(var(--size) * .8); line-height: 1; }
.lava-rug { width: 100%; height: 100%; border-radius: 50%; border: 6px dashed #fff8;
  background: repeating-radial-gradient(circle, #7e57c2 0 10%, #9575cd 10% 18%, #b39ddb 18% 24%); box-shadow: 0 6px 0 rgba(0,0,0,.12); }
.lava-spot.k-rug.sizzle .lava-rug { animation: lava-sizzle .5s ease-in-out infinite alternate; }
@keyframes lava-sizzle { to { box-shadow: 0 0 0 8px #ffab40, 0 0 22px 10px #ff7043; } }
.lava-spot.glow::before { content: ''; position: absolute; inset: -14%; border-radius: 40%; z-index: -1;
  background: radial-gradient(closest-side, #fffde7 0 45%, rgba(255,241,118,.9) 60%, rgba(255,241,118,0)); animation: lava-glow .8s ease-in-out infinite alternate; }
@keyframes lava-glow { from { opacity: .35; scale: .9; } to { opacity: 1; scale: 1.08; } }
`);

const CUSHIONS = ['#f48fb1', '#80cbc4', '#9fa8da', '#ffcc80', '#aed581'];
let tint = 0;

// kind → [width in vmin, height / width, seat top, art]
const KINDS = {
  sofa: [30, 0.62, '18%', (s) => h('span', { class: 'lava-emo', style: { '--size': `${s * 0.95}vmin` } }, '🛋️')],
  chair: [17, 1.1, '6%', (s) => h('span', { class: 'lava-emo', style: { '--size': `${s * 0.95}vmin` } }, '🪑')],
  books: [16, 0.9, '14%', (s) => h('span', { class: 'lava-emo', style: { '--size': `${s * 0.85}vmin` } }, '📚')],
  cushion: [17, 0.75, '34%', () => h('div', { class: 'lava-cushion', style: { '--c': CUSHIONS[tint++ % CUSHIONS.length] } })],
  stool: [15, 0.9, '22%', () => h('div', { class: 'lava-stool' })],
  toybox: [20, 1, '34%', (s, treat) => h('div', { class: 'lava-box', style: { '--size': `${s * 0.42}vmin` } },
    h('span', { class: 'lava-peek' }, '🧸'), treat ? h('span', { class: 'lava-treat' }, treat.e) : null)],
  rug: [30, 0.42, '46%', () => h('div', { class: 'lava-rug' })],
};

/** Draw the room into stage → { el, spot(kind, x, y, opts), floorTop } */
export function makeRoom(stage) {
  const el = h('div', { class: 'lava-room' },
    h('div', { class: 'lava-floor' }),
    h('div', { class: 'lava-deco lava-window' }),
    h('div', { class: 'lava-deco lava-frame' }, '🌈'),
    h('div', { class: 'lava-deco lava-plant' }, '🪴'),
    h('div', { class: 'lava-deco lava-lamp' }, '💡'));
  stage.append(el);
  return {
    el,
    floorTop: 52,
    /**
     * A thing to climb on, its centre at (x%, y%) of the room.
     * opts: { seats (number of animals it holds), w (width in vmin), treat, onTap }
     */
    spot(kind, x, y, { seats = 1, w, treat, onTap } = {}) {
      const [w0, ratio, seatTop, art] = KINDS[kind];
      const vw = w || w0;
      const body = h('div', { class: 'lava-body' }, art(vw, treat));
      const seatEls = Array.from({ length: seats }, (_, i) => h('div', { class: 'lava-seat',
        style: { '--seat': seatTop, left: `${seats === 1 ? 50 : 18 + (64 * i) / (seats - 1)}%` } }));
      body.append(...seatEls);
      const spot = h('div', { class: `lava-spot k-${kind}`, 'data-tap': '', 'data-kind': kind,
        style: { left: `${x}%`, top: `${y}%`, width: `${vw}vmin`, height: `${vw * ratio}vmin` } }, body);
      spot._body = body;
      spot._seats = seatEls;
      if (onTap) spot.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(spot); });
      el.append(spot);
      return spot;
    },
  };
}

/** A free seat of a spot (no animal on it), or null. */
export const freeSeat = (spot) => spot._seats.find((s) => !s.firstChild) || null;
