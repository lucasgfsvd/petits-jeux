// Backdrops for the find-it scenes (js/mechanics/seek.js): a CSS background and
// a few faint decorations around the edges (never touchable, never asked for).
// [emoji, x %, y %] — decorations stay in the outer band so objects stay clear.

export const SCENES = {
  meadow: {
    bg: 'linear-gradient(#bbdefb 0 22%, #aed581 22%, #8bc34a)',
    decor: [['☀️', 92, 7], ['☁️', 20, 7], ['🌳', 4, 30], ['🏡', 95, 30], ['🌼', 6, 94], ['🌼', 94, 94]],
  },
  savanna: {
    bg: 'linear-gradient(#ffe0b2 0 22%, #dce775 22%, #c0ca33)',
    decor: [['☀️', 92, 7], ['🌴', 4, 28], ['🌴', 96, 30], ['🪨', 6, 94], ['🌵', 94, 94]],
  },
  sea: {
    bg: 'linear-gradient(#4fc3f7, #0277bd 85%, #ffe082 85%)',
    decor: [['🫧', 5, 10], ['🫧', 95, 20], ['🪸', 5, 94], ['🪸', 95, 94], ['🐚', 50, 95]],
  },
  kitchen: {
    bg: 'linear-gradient(#fff3e0 0 18%, #d7a86e 18% 22%, #ffe0b2 22%)',
    decor: [['🪟', 6, 8], ['🫖', 94, 8], ['🧂', 4, 94], ['🥄', 96, 94]],
  },
  market: {
    bg: 'repeating-linear-gradient(90deg, #ef5350 0 40px, #fff 40px 80px) top / 100% 12% no-repeat, #fff8e1',
    decor: [['🧺', 5, 94], ['🧺', 95, 94], ['⚖️', 50, 95]],
  },
  street: {
    bg: 'linear-gradient(#bbdefb 0 18%, #9e9e9e 18%, #757575)',
    decor: [['🏢', 5, 8], ['🏠', 95, 8], ['🚦', 50, 7], ['🌳', 4, 94], ['🌳', 96, 94]],
  },
  bedroom: {
    bg: 'linear-gradient(#e1bee7 0 75%, #a1887f 75%)',
    decor: [['🪟', 6, 9], ['🖼️', 94, 9], ['🛏️', 5, 92], ['🪴', 95, 92]],
  },
  sky: {
    bg: 'linear-gradient(#4fc3f7, #e1f5fe 85%, #9ccc65 85%)',
    decor: [['🪁', 6, 10], ['🐦', 94, 12], ['🌳', 5, 94], ['🏠', 95, 94]],
  },
  stage: {
    bg: 'linear-gradient(90deg, #b71c1c 0 6%, transparent 6% 94%, #b71c1c 94%), linear-gradient(#4a148c, #880e4f 85%, #6d4c41 85%)',
    decor: [['💡', 25, 6], ['💡', 75, 6], ['🎵', 50, 7]],
  },
  body: {
    bg: 'radial-gradient(ellipse 30% 42% at 50% 50%, #ffe0b2 98%, transparent), linear-gradient(#e3f2fd, #bbdefb)',
    decor: [['🪞', 6, 10], ['🧴', 94, 92]],
  },
  map: {
    bg: 'radial-gradient(ellipse 22% 30% at 25% 40%, #81c784 97%, transparent), radial-gradient(ellipse 20% 26% at 72% 35%, #a5d6a7 97%, transparent), radial-gradient(ellipse 14% 18% at 60% 78%, #66bb6a 97%, transparent), #4fc3f7',
    decor: [['🧭', 6, 92], ['⛵', 94, 92]],
  },
  town: {
    bg: 'linear-gradient(#b3e5fc 0 25%, #cfd8dc 25% 30%, #c5e1a5 30%)',
    decor: [['🏥', 6, 10], ['🏫', 50, 9], ['🚒', 94, 12], ['🌳', 4, 94], ['🌳', 96, 94]],
  },
  paint: {
    bg: 'radial-gradient(circle at 12% 18%, #ffcdd2 0 9%, transparent 9.5%), radial-gradient(circle at 88% 22%, #c8e6c9 0 8%, transparent 8.5%), radial-gradient(circle at 80% 85%, #bbdefb 0 10%, transparent 10.5%), radial-gradient(circle at 15% 85%, #fff9c4 0 9%, transparent 9.5%), #ffffff',
    decor: [['🎨', 5, 8], ['🖌️', 95, 92]],
  },
  fridge: {
    bg: 'linear-gradient(90deg, transparent 0 93%, #9e9e9e 93% 95%, transparent 95%), linear-gradient(#eceff1, #cfd8dc)',
    decor: [['🧲', 5, 8], ['🍎', 95, 92]],
  },
  bubbles: {
    bg: 'radial-gradient(circle at 30% 20%, #e1f5fe, #81d4fa 60%, #29b6f6)',
    decor: [['🫧', 5, 8], ['🫧', 95, 92], ['🐠', 95, 8]],
  },
  playroom: {
    bg: 'linear-gradient(#fff9c4 0 78%, #ffcc80 78%)',
    decor: [['🪟', 6, 9], ['🧸', 95, 92], ['🪀', 5, 92]],
  },
};
