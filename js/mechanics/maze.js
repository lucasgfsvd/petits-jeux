// Maze: a little animal must reach its food (or home) through a garden of
// hedges. The child drags along the paths and the animal follows the finger,
// only along the paths: hedges stop it. A tap on a path in line with the
// animal sends it there too. A round = the animal reaches the end.
// opts: world: 'small' (2-3 turns) | 'big' (more turns, dead ends)
import { flash, freshTarget, pickOne } from '../core/ui.js';
import { makeDraggable } from '../core/grab.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { smallMazes, bigMazes, mazeFriends } from '../data/mazes.js';
import { mazePhrase } from '../data/phrases-maze.js';
import { parse, variant, shortest, corners, walk } from './maze/grid.js';
import { drawBoard } from './maze/look.js';

const STEP_MS = 75; // per cell walked

export function round(ctx) {
  const sr = ctx.stage.getBoundingClientRect();
  const pick = freshTarget(ctx, ctx.opts.world === 'big' ? bigMazes : smallMazes);
  // turned a quarter when the screen and the maze do not have the same shape
  const turn = (sr.height > sr.width) !== (pick.length > pick[0].length);
  const m = parse(variant(pick, { turn, flipX: Math.random() < 0.5, flipY: Math.random() < 0.5 }));
  const size = Math.floor(Math.min((sr.width - 40) / m.cols, (sr.height - 40) / m.rows, 140));
  const friend = pickOne(mazeFriends);
  const look = drawBoard(ctx.stage, m, friend, size);
  const { board, animal, goal } = look;

  let at = m.start;
  let anim = null;
  let bumped = '';
  let done = false;
  let resolve;
  const same = (a, b) => a.r === b.r && a.c === b.c;
  const hop = (el) => flash(el, 'mz-hop', 450);

  async function arrive() {
    done = true;
    ctx.hintTarget = null;
    await anim?.finished.catch(() => {});
    goal.animate([{ scale: 1 }, { scale: 1.4 }, { scale: 1 }], { duration: 450, iterations: 2 });
    hop(animal);
    await ctx.say(mazePhrase(friend.kind));
    await ctx.right(goal);
    resolve();
  }

  // walk the animal through cells (after `at`), one after the other
  function go(path) {
    const from = look.spot(at);
    at = path[path.length - 1];
    anim?.cancel();
    animal.style.translate = look.spot(at);
    anim = animal.animate([{ translate: from }, ...path.map((p) => ({ translate: look.spot(p) }))],
      { duration: STEP_MS * path.length, easing: 'linear' });
    path.forEach(look.print);
    sfx.tap();
    bumped = '';
    if (same(at, m.goal)) arrive();
  }

  // the finger is over cell p: follow it if the path allows, bump a hedge once
  function follow(p) {
    const cell = look.cellAt(p);
    if (done || !cell) return false;
    const path = walk(m, at, cell);
    if (path) { go(path); return true; }
    const key = `${cell.r},${cell.c}`;
    if (!m.open(cell.r, cell.c) && Math.abs(cell.r - at.r) + Math.abs(cell.c - at.c) === 1 && key !== bumped) {
      bumped = key;
      sfx.soft();
      flash(animal, 'wiggle', 500);
    }
    return false;
  }

  makeDraggable(board, {
    mode: 'none',
    enabled: () => !done,
    onMove: (_, p) => follow(p),
    onTap: (_, p) => {
      if (follow(p)) return;
      const cell = look.cellAt(p);
      if (cell && same(cell, at)) ctx.say(word(friend.who));
      else if (cell && same(cell, m.goal)) { ctx.say(word(friend.to)); hop(goal); }
      else sfx.tap();
      hop(animal);
    },
  });

  // the showing hand runs the way out, from wherever the animal is
  ctx.how = () => {
    const way = shortest(m, at, m.goal);
    if (!way || way.length < 2) return null;
    const b = board.getBoundingClientRect();
    return { move: 'swipe', points: corners(way).map((c) => ({ x: b.left + look.centre(c).x, y: b.top + look.centre(c).y })) };
  };
  ctx.hintTarget = animal;
  ctx.ask(() => mazePhrase('lead', friend), { picture: `${friend.animal}➜${friend.goal}` });
  return new Promise((r) => { resolve = r; });
}
