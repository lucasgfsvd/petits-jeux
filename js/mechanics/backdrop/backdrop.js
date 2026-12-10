// A calm scene behind a plain game (feeding in a paddock, hide and seek in a
// garden, memory on a picnic blanket…): a picture drawn for this app
// (icons/scenes/<id>.svg), framed like the find-it scenes. It sits behind
// everything and never takes a touch, so a tap on it is still an empty-spot
// tap (the shell's ripple answers it). Pale on purpose: the pieces stay the
// brightest, biggest things on screen. Redrawn each round, since the shell
// empties the stage between rounds (and a bag mixes games with and without).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('backdrop', `
.stage:has(> .bd) { isolation: isolate; }
.bd { position: absolute; z-index: -1; inset: 8px 16px calc(var(--safe-bottom) + 16px); border-radius: 28px;
  background: center / cover no-repeat; box-shadow: var(--shadow); pointer-events: none; }
`);

// Games whose mechanic is shared with plain quizzes get their scene by id
// (without the s-/b- world prefix): pick.js is every "where is…?" quiz.
const BY_GAME = { seasons: 'seasons' };

/** Put a scene behind this round: the game's own (BY_GAME), else the mechanic's id, else none. */
export function backdrop(ctx, id) {
  const scene = BY_GAME[ctx.game.id.slice(2)] || id;
  if (!scene) return null;
  const el = h('div', { class: 'bd', 'aria-hidden': 'true', style: { backgroundImage: `url("icons/scenes/${scene}.svg")` } });
  ctx.stage.prepend(el);
  return el;
}
