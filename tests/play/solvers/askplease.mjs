// Les mots magiques (js/mechanics/askplease.js): tap the glowing bubble — a
// polite request, then « Merci ! » (ctx.hintTarget keeps up). The wrong move
// is the rude bubble (big world): the parent asks for the magic word, the
// round does not advance.
export const timeout = 40000;

export async function step(hand) {
  const hint = await hand.hint();
  if (hint) await hand.tap(hint);
  else await hand.sleep(250); // the parent is pulling a face, answering
}

export async function wrong(hand) {
  const rude = await hand.one('.ap-rude');
  return rude ? hand.tap(rude) : false;
}
