// The showing hand: a big finger that performs a gesture on screen, so a child
// who missed (or cannot hear) the voice sees what to do. It is the fox's paw
// (the fox guides the app, fox/home-fox.js): an orange pointing hand with the
// fox's face riding at its wrist. Drawn above everything, it never blocks a
// touch, and it goes away the moment the child touches the screen.
//
//   showHand({ move: 'tap', from })              tap an element or point
//   showHand({ move: 'drag', from, to })         carry from → to
//   showHand({ move: 'hold', from })             press and keep pressing
//   showHand({ move: 'swipe', points: [p, …] })  slide along points
// from/to/points: an element, a {x, y} point, or a function returning one
// (read again on every repeat, so the hand follows things that move).
import { h } from './ui.js';
import { useStyle } from './style.js';
import { pawArt } from '../fox/art.js';

useStyle('guide', `
.guide-hand { position: fixed; left: 0; top: 0; z-index: 9000; pointer-events: none; font-size: 84px; line-height: 1;
  filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)); will-change: transform; }
.guide-hand .paw { display: block; overflow: visible; filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff); }
.guide-hand .paw-fox { position: absolute; left: 62px; top: 70px; font-size: 38px; }
.guide-ghost { z-index: 8998 !important; pointer-events: none !important; filter: drop-shadow(0 10px 8px rgba(0,0,0,.3)); }
.guide-ring { position: fixed; z-index: 8999; pointer-events: none; width: 90px; height: 90px; margin: -45px 0 0 -45px;
  border-radius: 50%; border: 8px solid #ffd54f; box-shadow: 0 0 18px #ffd54f; }
`);

const REPEATS = 3;
let current = null; // { stop() } — at most one hand at a time

/** The centre of an element / point / function; null when gone. */
function at(x) {
  const v = typeof x === 'function' ? x() : x;
  if (!v) return null;
  if ('x' in v && 'y' in v && !(v instanceof Element)) return v;
  if (!v.isConnected) return null;
  const r = v.getBoundingClientRect();
  if (r.width < 1 && r.height < 1) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// The paw's fingertip is at about (31, 5) px in its box (fox/art.js).
const TIP = { x: 31, y: 6 };
const tf = (p, s = 1) => `translate(${p.x - TIP.x}px, ${p.y - TIP.y}px) scale(${s})`;

function ring(p) {
  const r = h('div', { class: 'guide-ring', style: { left: `${p.x}px`, top: `${p.y}px` } });
  document.body.append(r);
  r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 650, easing: 'ease-out' })
    .onfinish = () => r.remove();
}

/** A see-through copy of the thing carried, so the hand visibly carries it. */
function ghostOf(from) {
  const src = typeof from === 'function' ? from() : from;
  if (!(src instanceof Element) || !src.isConnected) return null;
  const r = src.getBoundingClientRect();
  const el = src.cloneNode(true);
  el.removeAttribute('class');
  el.className = 'guide-ghost';
  Object.assign(el.style, { width: `${r.width}px`, height: `${r.height}px`, left: '0', top: '0', translate: '', transform: '' });
  el.style.cssText += ';position:fixed;margin:0;display:grid;place-items:center;';
  el.classList.add(...[...src.classList].filter((c) => !/hint|glow|right|done|grab/.test(c)));
  return { el, w: r.width, h: r.height };
}
const gt = (g, p) => `translate(${p.x - g.w / 2}px, ${p.y - g.h / 2}px) scale(.9)`;

/** Keyframes for one showing of the move; null when its places are gone. */
function frames(m) {
  const a = at(m.from ?? m.points?.[0]);
  if (!a) return null;
  const near = { x: a.x + 60, y: a.y + 90 };
  if (m.move === 'drag' || m.move === 'swipe') {
    const path = m.move === 'drag' ? [a, at(m.to)] : m.points.map(at);
    if (path.some((p) => !p)) return null;
    const last = path[path.length - 1];
    const ghost = m.move === 'drag' && ghostOf(m.from);
    return {
      press: a,
      ghost: ghost && {
        el: ghost.el,
        kf: [
          { transform: gt(ghost, a), opacity: 0, offset: 0 },
          { transform: gt(ghost, a), opacity: 0, offset: 0.2 },
          { transform: gt(ghost, a), opacity: 0.85, offset: 0.25 },
          ...path.slice(1).map((p, i) => ({ transform: gt(ghost, p), opacity: 0.85, offset: 0.25 + (0.55 * (i + 1)) / (path.length - 1) })),
          { transform: gt(ghost, last), opacity: 0.85, offset: 0.88 },
          { transform: gt(ghost, last), opacity: 0, offset: 1 },
        ],
      },
      kf: [
        { transform: tf(near), opacity: 0, offset: 0 },
        { transform: tf(a), opacity: 1, offset: 0.15 },
        { transform: tf(a, 0.85), offset: 0.25 },
        ...path.slice(1).map((p, i) => ({ transform: tf(p, 0.85), offset: 0.25 + (0.55 * (i + 1)) / (path.length - 1) })),
        { transform: tf(last, 1), opacity: 1, offset: 0.88 },
        { transform: tf(last, 1), opacity: 0, offset: 1 },
      ],
      ms: 2200 + 300 * path.length,
    };
  }
  const hold = m.move === 'hold';
  return {
    press: a,
    kf: [
      { transform: tf(near), opacity: 0, offset: 0 },
      { transform: tf(a), opacity: 1, offset: 0.2 },
      { transform: tf(a, 0.82), offset: 0.32 },
      { transform: tf(a, 0.82), offset: hold ? 0.8 : 0.42 },
      { transform: tf(a, 1), opacity: 1, offset: hold ? 0.88 : 0.55 },
      { transform: tf(a, 1), opacity: 1, offset: 0.9 },
      { transform: tf(a, 1), opacity: 0, offset: 1 },
    ],
    ms: hold ? 2600 : 1800,
  };
}

/** Show the move (repeated a few times); returns stop(). Any touch stops it. */
export function showHand(move, { repeats = REPEATS } = {}) {
  stopHand();
  const hand = h('div', { class: 'guide-hand', 'aria-hidden': 'true' }, h('div', { html: pawArt() }).firstChild, h('span', { class: 'paw-fox' }, '🦊'));
  let alive = true;
  let anim = null;
  let ghost = null;
  let timer = null;
  const stop = () => {
    if (!alive) return;
    alive = false;
    clearTimeout(timer);
    anim?.cancel();
    hand.remove();
    ghost?.remove();
    document.removeEventListener('pointerdown', stop, true);
    if (current?.stop === stop) current = null;
  };
  const once = (left) => {
    if (!alive) return;
    const f = left > 0 && frames(move);
    if (!f) { stop(); return; }
    ghost?.remove();
    ghost = f.ghost?.el || null;
    if (ghost) {
      document.body.append(ghost);
      ghost.animate(f.ghost.kf, { duration: f.ms, easing: 'ease-in-out', fill: 'forwards' });
    }
    anim = hand.animate(f.kf, { duration: f.ms, easing: 'ease-in-out', fill: 'forwards' });
    const pressAt = move.move === 'drag' || move.move === 'swipe' ? 0.22 : 0.42;
    timer = setTimeout(() => alive && ring(f.press), f.ms * pressAt);
    anim.onfinish = () => { timer = setTimeout(() => once(left - 1), 300); };
  };
  document.body.append(hand);
  document.addEventListener('pointerdown', stop, true);
  current = { stop, move };
  once(repeats);
  return stop;
}

export function stopHand() {
  current?.stop();
}

/** Is a hand showing now? */
export const handShowing = () => !!current;
