// Which stories each world's bookshelf shows. A new story = a new file in
// this folder (see kit.js for the format) + one line in shelf-small.js or
// shelf-big.js.
import small from './shelf-small.js';
import big from './shelf-big.js';

const SHELVES = { small, big: [...big, ...small] };

export const storiesFor = (world) => SHELVES[world] || SHELVES.small;
