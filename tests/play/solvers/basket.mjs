// Counting basket ("put three apples in the basket"): tap things into the
// basket until it holds the number asked (shown as 🍎×3).
const read = (hand) => hand.page.evaluate(() => ({
  want: parseInt(document.querySelector('.bk-target').textContent.split('×')[1], 10),
  have: parseInt(document.querySelector('.bk-num').textContent, 10),
}));

export async function step(hand) {
  const { want, have } = await read(hand);
  if (have > want) { await hand.tap(await hand.one('.bk-in')); return; } // take one back out
  if (have === want) return;
  const free = await hand.page.$$('.game .sk-obj:not([style*="hidden"]) .sk-hop');
  await hand.tap(free[0]);
  await hand.sleep(100);
}

/** Put one in and take it back out: the count goes back down, the round goes on. */
export async function wrong(hand) {
  const { want } = await read(hand);
  if (want < 2) return false;
  await hand.tap(await hand.one('.sk-obj .sk-hop'));
  await hand.sleep(200);
  await hand.tap(await hand.one('.bk-in'));
  await hand.sleep(200);
  return (await read(hand)).have === 0;
}
