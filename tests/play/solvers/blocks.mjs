// Blocks (js/mechanics/blocks.js): carry the square from the tray to the
// middle of the yard, high up, and let go; it falls onto the tower. Squares
// on squares never topple, so the tower grows to the star.
export const timeout = 45000;

const middleTop = async (hand) => {
  const yard = await (await hand.one('.bk-yard')).boundingBox();
  return { x: yard.x + yard.width / 2, y: yard.y + 50 };
};

export async function step(hand) {
  const sq = await hand.one('.bk-piece.bk-square:not(.done)');
  if (!sq) return;
  await hand.drag(sq, await middleTop(hand), { steps: 10 });
  await hand.sleep(900); // it falls and settles
}

/** Let the square go back over the tray: refused, it slides home. */
export async function wrong(hand) {
  const sq = await hand.one('.bk-piece.bk-square');
  const tray = await (await hand.one('.bk-tray')).boundingBox();
  await hand.drag(sq, { x: tray.x + tray.width / 2, y: tray.y + tray.height - 30 });
  return true;
}
