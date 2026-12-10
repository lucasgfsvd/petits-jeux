// 🎣 Fishing, two ways to play (no menu: the next way starts at once, the
// corner button changes it, core/modes.js): fill the bucket (fishing/bucket.js,
// opts.mode 'free' or 'order') and feed the hungry seal (fishing/seal.js).
// The sea, the hook and the line are fishing/sea.js.
import { useStyle } from '../core/style.js';
import { playWay } from '../core/modes.js';
import { fishWays } from '../data/phrases-fun.js';
import { bucket } from './fishing/bucket.js';
import { seal } from './fishing/seal.js';

useStyle('fishing', `
.game.fishing .stage { padding-top: 0; }
`);

const PLAY = { bucket, seal };

export function round(ctx) {
  const way = playWay(ctx, fishWays, { key: 'way', colors: ['#b3e5fc', '#e1f5fe'] });
  return PLAY[way.id](ctx);
}
