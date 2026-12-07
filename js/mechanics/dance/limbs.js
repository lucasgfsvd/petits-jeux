// Limb dragging for the dance puppet: a limb TURNS around its joint, so this is
// not core/grab.js (which moves things to positions).
// Moving the dancer with the finger (several fingers at once work):
// - drag a hand or a foot: the limb turns around its shoulder / hip to follow;
// - drag the body: sideways moves along the stage, down ducks, a flick up jumps;
// - the 🔄 button spins; a tap on any part names it.
// Everything is reported through callbacks; the instructions are checked in moves.js.
import { PARTS } from './puppet.js';

const DEG = 180 / Math.PI;

/**
 * cb: { onLimb(id, startedAt), onWave(id, startedAt), onMove(startedAt), onDuck(startedAt),
 *       onJump(startedAt), onSpin(startedAt), onTouch(part), onAny() } — startedAt = when the
 *       finger landed (Date.now()), so a gesture begun before a direction can be ignored.
 */
export function attachGrab(puppet, stage, cb) {
  const drags = new Map();
  const half = () => stage.getBoundingClientRect().width / 2;

  puppet.svg.addEventListener('pointerdown', (e) => {
    const part = e.target.closest?.('[data-part]')?.dataset.part;
    if (!part) return;
    e.preventDefault();
    e.stopPropagation();
    puppet.svg.setPointerCapture?.(e.pointerId);
    puppet.el.classList.add('dragging');
    const d = { part, sx: e.clientX, sy: e.clientY, t: Date.now(), moved: 0, recent: [{ y: e.clientY, t: Date.now() }] };
    if (PARTS[part]) {
      const [px, py] = PARTS[part].pivot;
      d.pivot = puppet.screenPoint(px, py);
      d.last = puppet.pose[part];
      d.dir = 0;
      d.turn = d.last;
      d.flips = 0;
    } else {
      d.x0 = puppet.pose.x;
    }
    drags.set(e.pointerId, d);
    cb.onAny?.();
  });

  puppet.svg.addEventListener('pointermove', (e) => {
    const d = drags.get(e.pointerId);
    if (!d) return;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.sx, e.clientY - d.sy));
    d.recent.push({ y: e.clientY, t: Date.now() });
    if (d.recent.length > 6) d.recent.shift();
    if (PARTS[d.part]) moveLimb(d, e);
    else moveBody(d, e);
  });

  function moveLimb(d, e) {
    if (d.moved < 6) return;
    const vx = e.clientX - d.pivot.x;
    const vy = e.clientY - d.pivot.y;
    // side 1 (left of the screen) raises outward to the left, side -1 to the right.
    const deg = Math.atan2(PARTS[d.part].side === 1 ? -vx : vx, vy) * DEG;
    puppet.setLimb(d.part, deg);
    const now = puppet.pose[d.part];
    // Waving = the raised hand going back and forth.
    const dir = Math.sign(now - d.last);
    if (dir && dir !== d.dir && Math.abs(now - d.turn) > 12) {
      if (d.dir) d.flips += 1;
      d.dir = dir;
      d.turn = now;
    }
    d.last = now;
    if (d.part.startsWith('hand') && now > 95 && d.flips >= 2 && !d.waved) {
      d.waved = true;
      cb.onWave?.(d.part, d.t);
    }
    cb.onLimb?.(d.part, d.t);
  }

  function moveBody(d, e) {
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) > 8) {
      puppet.setX(d.x0 + dx, half());
      d.slid = true;
      cb.onMove?.(d.t);
    }
    const duck = dy > 45;
    if (duck !== puppet.pose.ducking) {
      puppet.setDuck(duck);
      if (duck) cb.onDuck?.(d.t);
    }
  }

  const end = (e) => {
    const d = drags.get(e.pointerId);
    if (!d) return;
    drags.delete(e.pointerId);
    if (!drags.size) puppet.el.classList.remove('dragging');
    if (d.part === 'body') {
      const first = d.recent[0];
      const speed = (e.clientY - first.y) / Math.max(1, Date.now() - first.t); // px/ms, negative = up
      const up = e.clientY - d.sy;
      if (puppet.pose.ducking) puppet.setDuck(false);
      if (up < -40 || speed < -0.5) {
        puppet.play('jump');
        cb.onJump?.(d.t);
        return;
      }
    }
    if (d.moved < 8 && Date.now() - d.t < 500) cb.onTouch?.(d.part);
  };
  puppet.svg.addEventListener('pointerup', end);
  puppet.svg.addEventListener('pointercancel', end);

  puppet.spinBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    puppet.play('spin');
    cb.onAny?.();
    cb.onSpin?.(Date.now());
  });

  return { busy: () => drags.size > 0 };
}
