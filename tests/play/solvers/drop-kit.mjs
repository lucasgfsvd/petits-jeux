// Shared by the drag-it-into-place games (shadow, puzzle, feed, sort,
// seasonsort): carry the piece the game would make glow (ctx.hintTarget)
// onto each candidate place in turn until one accepts it — what a child
// does when unsure — trying the likely match first, by tapping the piece
// then the place (tap to carry, core/lift.js), then by dragging.

const isPlaced = (piece) => piece.evaluate((p) => !p.isConnected || p.classList.contains('done') || window.__pj.ctx.hintTarget !== p);

/**
 * zonesSel: candidate drop places; match(piece, zone) in the page → true for
 * the likely one (tried first). Returns after the piece is placed or every
 * place was tried.
 */
export async function placeHint(hand, zonesSel, match = null) {
  const piece = await hand.hint();
  if (!piece) return;
  let zones = await hand.all(zonesSel);
  if (match) {
    const scored = await Promise.all(zones.map((z) => piece.evaluate(match, z)));
    zones = [...zones.filter((_, i) => scored[i]), ...zones.filter((_, i) => !scored[i])];
  }
  // like a child who does not drag yet: tap the piece (it lifts), tap the place
  if (zones.length && (await hand.tap(piece))) {
    await hand.sleep(150);
    await hand.tap(zones[0]);
    await hand.sleep(300);
    if (await isPlaced(piece)) return;
  }
  for (const zone of zones) {
    if (!(await hand.drag(piece, zone))) return;
    await hand.sleep(250);
    if (await isPlaced(piece)) return;
  }
}

/** Drop a piece that is NOT the hint onto the first zone that does not match it. */
export async function dropWrong(hand, piecesSel, zonesSel, match) {
  const hint = await hand.hint();
  for (const piece of await hand.all(piecesSel)) {
    if (hint && await piece.evaluate((p, h) => p === h, hint)) continue;
    for (const zone of await hand.all(zonesSel)) {
      if (match && await piece.evaluate(match, zone)) continue;
      return hand.drag(piece, zone);
    }
  }
  return false;
}
