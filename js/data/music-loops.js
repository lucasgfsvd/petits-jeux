// The background music (played by js/core/music.js): one quiet loop per kind
// of game, and which mechanic gets which kind. All melodies are original.
// Notation: one token per step (an eighth note): 'c5', 'f#4', 'bb3', a chord
// 'g3+b3', or '.' for silence. Each part loops on its own length.
// A loop: { bpm, lead, leadType, leadVol, leadLen (in steps), bass, bassVol,
//   bassLen, chords?, chordVol?, drums?: { kick: 'x...', hat: '..x.' } }.

/** Which kind of music each mechanic gets. 'none': the game makes its own music. */
const KINDS = {
  // find-it, quizzes, learning games and stories: slow and soft
  calm: ['seek', 'bag', 'basket', 'trays', 'arith', 'pick', 'inorder', 'nextitem', 'whenday', 'seasonsort',
    'yearwheel', 'calendar', 'mycalendar', 'clock', 'myclock', 'week', 'money', 'missing', 'pattern', 'order',
    'sort', 'shadow', 'hide', 'memory', 'odd', 'same', 'compare', 'read', 'firstsound', 'trace', 'maze',
    'puzzle', 'stars', 'stories', 'sounds', 'feed', 'bigsmall', 'count', 'geo', 'bodyparts'],
  // sports, races and the fox
  bouncy: ['football', 'basketball', 'jump', 'rocket', 'lava', 'spiderhero', 'trampoline'],
  // making things and looking after: studio, painting, kitchen, dressing up, the pet
  gentle: ['studio', 'paint', 'colorin', 'kitchen', 'recipe', 'dressup', 'pet', 'chores', 'askplease'],
  // toys to play with
  playful: ['cars', 'playground', 'train', 'pop', 'blocks', 'dino', 'fishing', 'hotcold', 'flytrip'],
  // music games and the kart engine: no background music at all
  none: ['drums', 'piano', 'song', 'dance', 'ballet', 'simon', 'kart'],
};

const KIND_OF = new Map(Object.entries(KINDS).flatMap(([kind, mechs]) => mechs.map((m) => [m, kind])));

/** The kind of music for a mechanic ('calm' when it is not listed), null for none. */
export function kindOf(mech) {
  const kind = KIND_OF.get(mech) || 'calm';
  return kind === 'none' ? null : kind;
}

export const LOOPS = {
  // F major, slow music-box steps
  calm: {
    bpm: 66,
    lead: 'a4 . c5 . d5 . . . c5 . a4 . g4 . . . f4 . g4 . a4 . c5 . d5 . . . . . . . '
      + 'f5 . d5 . c5 . . . d5 . c5 . a4 . . . g4 . a4 . c5 . a4 . f4 . . . . . . .',
    leadType: 'triangle', leadVol: 0.06, leadLen: 3,
    bass: 'f2 . . . . . . . d3 . . . . . . . bb2 . . . . . . . c3 . . . . . . . '
      + 'f2 . . . . . . . a2 . . . . . . . bb2 . . . . . . . c3 . . . . . . .',
    bassVol: 0.07, bassLen: 7,
    chords: 'f4+a4 . . . . . . . f4+a4 . . . . . . . f4+bb4 . . . . . . . e4+g4 . . . . . . . ',
    chordVol: 0.018,
  },
  // C major, hopping eighths over a light beat
  bouncy: {
    bpm: 116,
    lead: 'c5 . e5 g5 . e5 c5 . d5 . f5 a5 . g5 . . e5 . g5 c6 . a5 g5 . f5 e5 d5 . g4 . . . '
      + 'c5 . e5 g5 . a5 g5 . f5 . a5 . g5 e5 . . d5 e5 f5 . e5 d5 c5 . d5 . b4 . c5 . . .',
    leadType: 'triangle', leadVol: 0.05, leadLen: 0.9,
    bass: 'c3 . c4 . c3 . c4 . d3 . d4 . d3 . d4 . a2 . a3 . a2 . a3 . f2 . f3 . g2 . g3 . '
      + 'c3 . c4 . c3 . c4 . f2 . f3 . f2 . f3 . g2 . g3 . g2 . g3 . g2 . g3 . c3 . . .',
    bassVol: 0.06, bassLen: 0.9,
    drums: { kick: 'x...x...', hat: '..x...x.' },
  },
  // G major, a slow swaying three-beat
  gentle: {
    bpm: 90,
    lead: 'b4 . . . d5 . c5 . . . a4 . g4 . a4 . b4 . d5 . . . . . '
      + 'e5 . . . d5 . c5 . b4 . a4 . b4 . . . a4 . g4 . . . . .',
    leadType: 'sine', leadVol: 0.07, leadLen: 2.5,
    bass: 'g2 . . . . . a2 . . . . . e2 . . . . . d3 . . . . . c3 . . . . . a2 . . . . . d3 . . . . . g2 . . . . .',
    bassVol: 0.07, bassLen: 5,
    chords: '. . g3+b3 . g3+b3 . . . a3+c4 . a3+c4 . . . g3+b3 . g3+b3 . . . f#3+a3 . f#3+a3 . '
      + '. . g3+c4 . g3+c4 . . . a3+c4 . a3+c4 . . . f#3+a3 . f#3+a3 . . . g3+b3 . g3+b3 .',
    chordVol: 0.02,
  },
  // F major, short marimba-like notes that skip about
  playful: {
    bpm: 104,
    lead: 'f5 . c5 . f5 g5 a5 . g5 . e5 . c5 . . . d5 . f5 . bb4 . d5 . c5 . . a4 c5 . . . '
      + 'a5 . f5 . a5 bb5 c6 . bb5 . g5 . e5 . . . f5 e5 d5 . c5 . a4 . f4 . a4 . f4 . . .',
    leadType: 'triangle', leadVol: 0.055, leadLen: 0.7,
    bass: 'f3 . . . c3 . . . c3 . . . g2 . . . bb2 . . . f3 . . . f3 . . . c3 . . . '
      + 'f3 . . . c3 . . . c3 . . . g2 . . . bb2 . . . c3 . . . f2 . . . . . . .',
    bassVol: 0.07, bassLen: 1.5,
  },
};
