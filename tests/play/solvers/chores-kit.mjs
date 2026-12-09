// The tool chores of js/mechanics/chores/ (plants, dishes, sweep, fish): a
// tool is carried and held or rubbed over things, or tapped — no drop place.
// Each function makes one move and returns true when it did something.

/** Back-and-forth points around a centre (a scrubbing finger). */
function zigzag(c, ax, ay, passes) {
  const pts = [];
  for (let i = 0; i < passes; i++) pts.push({ x: c.x + (i % 2 ? ax : -ax), y: c.y + ((i % 3) - 1) * ay });
  return pts;
}

/** Centre of the first element matching sel (in the game) for which keep(el) is true. */
const centreOf = (hand, sel, keep = 'true') => hand.page.evaluate(([s, k]) => {
  const ok = (0, eval)(`(el) => ${k}`);
  const el = [...document.querySelectorAll(`.game ${s}`)].find(ok);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
}, [sel, keep]);

/** Scrub: carry the tool onto c, then rub it back and forth. */
async function scrub(hand, tool, c, ax, ay, passes) {
  const a = await hand.point(tool);
  if (!a || !c) return false;
  await hand.stroke([a, { x: a.x + 20, y: a.y }, c, ...zigzag(c, ax, ay, passes)], { steps: 4 });
  return true;
}

/** Plants: hold the watering can over a pot that has not bloomed yet. */
export async function plants(hand) {
  const pot = await centreOf(hand, '.ch-pot', "!el.querySelector('.plant').style.transform.includes('1.9')");
  const can = await hand.one('.ch-can');
  if (!pot || !can) return false;
  return hand.drag(can, pot, { steps: 6, hold: 2400 });
}

/** Dishes: scrub the plate in the sink with the sponge, then touch the tap. */
export async function dishes(hand) {
  const tap = await hand.one('.ch-tap.ready');
  if (tap) return hand.tap(tap);
  const hint = await hand.hint();
  const isSponge = hint && await hint.evaluate((h) => !h.classList.contains('ch-tap'));
  if (!isSponge) return false;
  const plates = await hand.page.$$eval('.game .ch-dish', (ds) => ds.map((d) => {
    const r = d.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
  }));
  const plate = plates[plates.length - 1]; // the newest plate is the one in the sink
  if (!plate) return false;
  return scrub(hand, hint, plate, plate.w * 0.3, plate.w * 0.15, 16);
}

/** Sweep: rub the broom over the next dust pile. */
export async function sweep(hand) {
  const pile = await centreOf(hand, '.ch-dust', "!el.parentElement.classList.contains('gone')");
  const broom = await hand.one('.ch-broom');
  if (!pile || !broom) return false;
  return scrub(hand, broom, pile, 40, 8, 10);
}

/** Fish: touch the food box (a tap shakes in one pinch), then let it come back. */
export async function fish(hand) {
  const box = await hand.one('.ch-flakes');
  if (!box) return false;
  await hand.tap(box);
  await hand.sleep(1900);
  return true;
}
