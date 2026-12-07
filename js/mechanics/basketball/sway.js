// Moves a hoop along a path while no ball is flying: path(ms) gives its x
// (0…1), and optionally an extra transform for whatever carries it.
// Stops as soon as the game is closed.
export function swayLoop(ctx, hoop, state, path, { carrier = null, bob = null } = {}) {
  const t0 = performance.now();
  let paused = 0;
  let last = t0;
  const frame = (now) => {
    if (!ctx.alive) return;
    if (state.busy) paused += now - last; // the hoop waits while the ball flies
    else {
      const t = now - t0 - paused;
      hoop.x = path(t);
      hoop.el.style.left = `${hoop.x * 100}%`;
      if (carrier) carrier.style.left = `${hoop.x * 100}%`;
      if (bob) bob(t);
    }
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
