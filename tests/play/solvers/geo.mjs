// Geography (js/mechanics/geo.js), played like a child: on the map, touch the
// place the game would make glow (ctx.hintTarget, a ring on it); in the
// puzzle, carry the glowing piece onto its empty outline (drop-kit.mjs).
// The wrong move: touch another place on the map, or drop a piece on
// another place's outline.
import { placeHint, dropWrong } from './drop-kit.mjs';

const same = (piece, zone) => piece.dataset.id === zone.dataset.id;

export async function step(hand) {
  if (await hand.one('.geo-piece')) return placeHint(hand, '.geo-hole', same);
  await hand.tap(await hand.hint());
  await hand.sleep(300);
}

export async function wrong(hand) {
  if (await hand.one('.geo-piece')) return dropWrong(hand, '.geo-piece', '.geo-hole', same);
  const hint = await hand.hint();
  const asked = hint && (await hint.evaluate((s) => s.dataset.id));
  for (const land of await hand.all('.geo-land:not(.around)')) {
    const id = await land.evaluate((p) => p.dataset.id);
    const big = await land.evaluate((p) => { const r = p.getBoundingClientRect(); return r.width > 90 && r.height > 90 && r.left > 0 && r.top > 90 && r.right < innerWidth - 200 && r.bottom < innerHeight; });
    if (id !== asked && big) return hand.tap(land);
  }
  return false;
}
