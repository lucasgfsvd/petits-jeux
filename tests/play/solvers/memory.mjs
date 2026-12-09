// Memory pairs: turn a card, then turn the one with the same picture.
// (The solver looks at the card faces the way a child who remembers would.)
const cards = (hand) => hand.page.$$eval('.mem-card', (els) => els.map((c, i) => ({
  i, pic: c.querySelector('.mem-front').textContent, open: c.classList.contains('open'), matched: c.classList.contains('matched'),
})));

export async function step(hand) {
  const all = await cards(hand);
  const handles = await hand.all('.mem-card');
  const open = all.find((c) => c.open && !c.matched);
  const pick = open
    ? all.find((c) => c.pic === open.pic && c.i !== open.i && !c.open)
    : all.find((c) => !c.open && !c.matched);
  if (pick) await hand.tap(handles[pick.i]);
  await hand.sleep(100);
}

/** Turn two different pictures: they must turn back, nothing counts. */
export async function wrong(hand) {
  const all = await cards(hand);
  const handles = await hand.all('.mem-card');
  const a = all[0];
  const b = all.find((c) => c.pic !== a.pic);
  if (!b) return false;
  await hand.tap(handles[a.i]);
  await hand.tap(handles[b.i]);
  await hand.sleep(1300); // they turn back after 1.1 s
  return true;
}
