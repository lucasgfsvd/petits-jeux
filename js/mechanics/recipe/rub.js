// Rubbing, for stirring, rolling, spreading, washing, cutting: carry a tool
// over the target and move it about, or rub the target with the finger
// itself. A tap on the target (or a tool tapped up then tapped down on it)
// does a little too, so a child who only taps still gets there.
// onRub(px, point) gets the distance moved over the target.
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { carry, centre } from '../chores/kit.js';

export function rubbing(ctx, room, { tool, target, say, tapPx = 160, pad = 14, onRub }) {
  const over = (pt) => hits(pt, target, pad);
  const follow = () => {
    let last = null;
    let moves = 0;
    return {
      start() { last = null; moves = 0; },
      move(pt) {
        const was = last;
        last = pt;
        moves += 1;
        if (was && over(pt)) onRub(Math.hypot(pt.x - was.x, pt.y - was.y), pt);
      },
      end(pt) {
        if (moves <= 1 && pt && over(pt)) onRub(tapPx, pt); // tapped up, tapped down here
        last = null;
        moves = 0;
      },
    };
  };
  if (tool) {
    const f = follow();
    carry(ctx, tool, room, { say, onPick: f.start, onMove: f.move, onEnd: f.end });
  }
  const f = follow();
  makeDraggable(target, {
    mode: 'none',
    lift: false,
    enabled: () => ctx.alive,
    onTap: (_, pt) => onRub(tapPx, pt || centre(target)),
    onPick: f.start,
    onMove: (_, pt) => f.move(pt),
    onDrop: () => { f.end(null); return false; },
  });
}

/** The showing hand's rub: from the tool, then back and forth over the target. */
export function rubMove(tool, target, passes = 6) {
  return () => {
    if (!target.isConnected) return null;
    const c = centre(target);
    const r = target.getBoundingClientRect();
    const ax = r.width * 0.3;
    const pts = Array.from({ length: passes }, (_, i) => ({ x: c.x + (i % 2 ? ax : -ax), y: c.y + ((i % 3) - 1) * r.height * 0.15 }));
    return { move: 'swipe', points: tool?.isConnected ? [centre(tool), ...pts] : pts };
  };
}
