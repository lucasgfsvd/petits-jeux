// Mon corps (js/mechanics/bodyparts.js): touch way — tap the glowing spot
// on the named part (ctx.hintTarget); build way — carry the glowing piece
// onto the empty outline places until one takes it.
import { placeHint } from './drop-kit.mjs';
import * as hint from './hint.mjs';

export async function step(hand) {
  if (await hand.one('.bp-tray')) return placeHint(hand, '.bp-slot:not(:has(.bp-piece))');
  await hint.step(hand);
  return hand.sleep(300);
}

/** Touch way only: touch the belly while another part is asked (it names itself, nothing advances). */
export async function wrong(hand) {
  if (await hand.one('.bp-tray')) return false;
  const fig = await hand.one('.bp-fig');
  const asked = await hand.page.evaluate(() => window.__pj.ctx._prompt?.() || '');
  if (!fig || /ventre|nombril|épaules|おなか|おへそ|かた/.test(asked)) return false;
  const b = await fig.boundingBox();
  return hand.tap({ x: b.x + b.width * 0.5, y: b.y + (b.height * 190) / 420 });
}
