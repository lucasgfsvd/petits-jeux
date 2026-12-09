// La danse: pick a dancer, then for each direction press its picture button,
export const timeout = 60000;
// or (limb directions) tap the hand / knee that glows.
const move = (hand) => hand.page.evaluate(() => window.__pjDanceMove);

export async function step(hand) {
  const pick = await hand.one('.dn-pick');
  if (pick) { await hand.tap(pick); await hand.sleep(500); return; }
  const id = await move(hand);
  if (!id) { await hand.sleep(300); return; }
  const btn = await hand.one(`.dn-move[data-move="${id}"]`);
  if (btn) { await hand.tap(btn); await hand.sleep(1200); return; }
  // A limb direction: the part to tap glows within 3 s.
  for (let i = 0; i < 20 && !(await hand.one('.dn-ring.on')); i++) await hand.sleep(200);
  const part = await hand.page.evaluate(() =>
    document.querySelector('.dn-ring.on')?.parentElement.querySelector('[data-part]')?.dataset.part);
  if (part) await hand.tap(await hand.one(`[data-part="${part}"]`));
  await hand.sleep(700);
}

/** Press a picture that is not the one asked for: the dancer dances, nothing counts. */
export async function wrong(hand) {
  for (let i = 0; i < 40 && !(await move(hand)); i++) {
    const pick = await hand.one('.dn-pick');
    if (pick) await hand.tap(pick);
    await hand.sleep(300);
  }
  const id = await move(hand);
  if (!id) return false;
  for (const b of await hand.all('.dn-move')) {
    if (await b.evaluate((x, m) => x.dataset.move === m, id)) continue;
    await hand.tap(b);
    await hand.sleep(1500);
    return true;
  }
  return false;
}
