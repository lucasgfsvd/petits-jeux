// The kinds of games, for the trip: the next stop always shows a game of
// another kind than the last ones played to a star (trip/next.js). A game's
// kind comes from its mechanic name; defined once, here.

/** In the order the trip turns through them. */
export const KINDS = ['sport', 'animals', 'puzzle', 'music', 'vehicles', 'make', 'learn', 'story'];

const BY_KIND = {
  sport: ['jump', 'football', 'basketball', 'pop', 'lava', 'spiderhero', 'trampoline'],
  animals: ['fishing', 'dino', 'pet', 'feed', 'playground', 'sounds'],
  puzzle: ['memory', 'maze', 'puzzle', 'shadow', 'missing', 'pattern', 'odd', 'same', 'order', 'inorder', 'nextitem', 'hide', 'trays', 'hotcold'],
  music: ['dance', 'ballet', 'piano', 'drums', 'song', 'simon'],
  vehicles: ['kart', 'cars', 'rocket', 'train', 'flytrip'],
  make: ['studio', 'kitchen', 'recipe', 'dressup', 'blocks', 'paint', 'colorin', 'chores', 'trace'],
  story: ['stories', 'story', 'askplease'],
  learn: ['geo', 'bodyparts'],
};

const KIND_OF = new Map(Object.entries(BY_KIND).flatMap(([kind, mechs]) => mechs.map((m) => [m, kind])));

/** The kind of a mechanic, one of KINDS: every other one (quizzes, bags, clocks, the shop…) is 'learn'. */
export const kindOf = (mech) => KIND_OF.get(mech) || 'learn';
