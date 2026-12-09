// Repeat after me (simon.js): wait for the pattern to finish, then tap the
export const timeout = 45000;
// pad the game would make glow — the next one of the pattern.
export async function step(hand) {
  const el = await hand.hint();
  if (el) await hand.tap(el);
  await hand.sleep(el ? 250 : 400);
}

/** Once it is the child's turn, tap a pad that is not the next one. */
export async function wrong(hand) {
  for (let i = 0; i < 80 && !(await hand.hint()); i++) await hand.sleep(250);
  const hint = await hand.hint();
  if (!hint) return false;
  for (const el of await hand.all('[data-pad]')) {
    if (await el.evaluate((a, h) => a === h, hint)) continue;
    return hand.tap(el);
  }
  return false;
}
