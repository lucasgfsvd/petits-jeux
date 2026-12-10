// Maze (js/mechanics/maze.js): look at the garden (which squares are path,
// where the animal and its food are), find the way out, and drag the finger
// from the animal along the paths, turn by turn, like a child tracing it.
export const timeout = 40000;

// In the page: the cells, the cell size, and where the animal and the goal are.
function readMaze() {
  const board = document.querySelector('.mz-board');
  if (!board) return null;
  const b = board.getBoundingClientRect();
  const cells = [...board.querySelectorAll('.mz-cell')];
  const cols = Math.max(...cells.map((c) => +c.dataset.c)) + 1;
  const size = b.width / cols;
  const cellOf = (el) => {
    const r = el.getBoundingClientRect();
    return { r: Math.floor((r.top + r.height / 2 - b.top) / size), c: Math.floor((r.left + r.width / 2 - b.left) / size) };
  };
  return {
    left: b.left, top: b.top, size, cols, rows: cells.length / cols,
    open: cells.filter((c) => c.classList.contains('mz-path')).map((c) => `${c.dataset.r},${c.dataset.c}`),
    animal: cellOf(board.querySelector('.mz-animal')),
    goal: cellOf(board.querySelector('.mz-goal')),
  };
}

function way(z) {
  const open = new Set(z.open);
  const key = (p) => `${p.r},${p.c}`;
  const prev = new Map([[key(z.animal), null]]);
  const queue = [z.animal];
  while (queue.length) {
    const p = queue.shift();
    if (key(p) === key(z.goal)) {
      const out = [];
      for (let q = p; q; q = prev.get(key(q))) out.unshift(q);
      return out;
    }
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const q = { r: p.r + dr, c: p.c + dc };
      if (open.has(key(q)) && !prev.has(key(q))) { prev.set(key(q), p); queue.push(q); }
    }
  }
  return null;
}

const at = (z, p) => ({ x: z.left + (p.c + 0.5) * z.size, y: z.top + (p.r + 0.5) * z.size });

export async function step(hand) {
  const z = await hand.page.evaluate(readMaze);
  const path = z && way(z);
  if (!path || path.length < 2) return;
  await hand.stroke(path.map((p) => at(z, p)), { steps: 4 });
  await hand.sleep(500);
}

/** Drag from the animal into a hedge next to it: it must not get through. */
export async function wrong(hand) {
  const z = await hand.page.evaluate(readMaze);
  if (!z) return false;
  const open = new Set(z.open);
  const { r, c } = z.animal;
  const d = [[0, 1], [1, 0], [0, -1], [-1, 0]].find(([dr, dc]) => !open.has(`${r + dr},${c + dc}`)
    && r + dr >= 0 && c + dc >= 0 && r + dr < z.rows && c + dc < z.cols);
  if (!d) return false;
  const p = (k) => at(z, { r: r + d[0] * k, c: c + d[1] * k });
  await hand.stroke([p(0), p(0.6), p(1)], { steps: 3 });
  return true;
}
