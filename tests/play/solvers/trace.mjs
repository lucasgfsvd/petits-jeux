// Writing: trace over the big grey glyph. The solver looks at the guide
// drawing and runs the finger along it, row by row, like colouring it in.
export const timeout = 40000;

// In the page: the glyph's horizontal runs, in screen points, one every few px.
function glyphRuns() {
  const guide = document.querySelector('.tr-box canvas:not(.ink)');
  const r = guide.getBoundingClientRect();
  const k = guide.width / r.width; // device px per css px
  const d = guide.getContext('2d').getImageData(0, 0, guide.width, guide.height).data;
  const line = r.width * 0.085; // the ink's width (trace.js)
  const runs = [];
  for (let cy = line / 3; cy < r.height; cy += line * 0.6) {
    const y = Math.round(cy * k);
    let start = -1;
    for (let x = 0; x <= guide.width; x++) {
      const on = x < guide.width && d[(y * guide.width + x) * 4 + 3] > 100;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        const a = start / k + line * 0.4;
        const b = x / k - line * 0.4;
        const mid = (start + x) / 2 / k;
        runs.push(a < b ? [{ x: r.left + a, y: r.top + cy }, { x: r.left + b, y: r.top + cy }] : [{ x: r.left + mid, y: r.top + cy }]);
        start = -1;
      }
    }
  }
  return runs;
}

export async function step(hand) {
  const runs = await hand.page.evaluate(glyphRuns);
  for (const run of runs) {
    await hand.stroke(run.length > 1 ? run : [run[0], { x: run[0].x + 1, y: run[0].y }]);
    if (!(await hand.page.$('.tr-box'))) return; // solved: the next round is being drawn
  }
}

/** A line in the corner, off the glyph: not enough, nothing happens. */
export async function wrong(hand) {
  const box = await (await hand.one('.tr-box')).boundingBox();
  await hand.stroke([{ x: box.x + 8, y: box.y + 8 }, { x: box.x + 40, y: box.y + 12 }]);
  return true;
}
