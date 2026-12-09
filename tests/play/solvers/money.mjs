// The shop: put coins on the tray until they make the price exactly.
const read = (hand) => hand.page.evaluate(() => ({
  price: parseInt(document.querySelector('.mo-tag').textContent, 10),
  sum: parseInt(document.querySelector('.mo-total').textContent, 10),
}));

const coin = async (hand, v) => {
  for (const c of await hand.all('.mo-purse .mo-coin')) {
    if ((await c.textContent()).startsWith(String(v))) return c;
  }
  return null;
};

export async function step(hand) {
  const { price, sum } = await read(hand);
  if (sum >= price) return; // paid (or the tray is being emptied)
  const c = (price - sum >= 2 && await coin(hand, 2)) || await coin(hand, 1);
  await hand.tap(c);
  await hand.sleep(80);
}

/** Pay one euro too much: the coins come back, nothing is bought. */
export async function wrong(hand) {
  const { price } = await read(hand);
  if (price % 2 === 0) await hand.tap(await coin(hand, 1));
  for (let k = 0; k < Math.ceil(price / 2); k++) await hand.tap(await coin(hand, 2));
  await hand.sleep(800); // returned after 0.5 s
  return true;
}
