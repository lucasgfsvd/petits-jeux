// 🎣 Fishing: the bucket (fishing/bucket.js, opts.mode 'free' or 'order').
// The sea, the hook and the line are fishing/sea.js.
import { useStyle } from '../core/style.js';
import { bucket } from './fishing/bucket.js';

useStyle('fishing', `
.game.fishing .stage { padding-top: 0; }
`);

export const round = (ctx) => bucket(ctx);
