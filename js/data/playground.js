// The animal playground scenes: who lives where, drawn with full-body emoji.
// Words and cries come from words-living.js; a few animals only live here.
import { allAnimals } from './words-living.js';

const extra = [
  { id: 'goat', e: '🐐', fr: 'la chèvre', ja: 'やぎ', snd: { fr: 'bêê', ja: 'めえめえ' } },
  { id: 'camel', e: '🐪', fr: 'le chameau', ja: 'らくだ', snd: null },
  { id: 'rhino', e: '🦏', fr: 'le rhinocéros', ja: 'さい', snd: null },
  { id: 'flamingo', e: '🦩', fr: 'le flamant rose', ja: 'フラミンゴ', snd: null },
  { id: 'parrot', e: '🦜', fr: 'le perroquet', ja: 'オウム', snd: { fr: 'coucou', ja: 'こんにちは' } },
];
const byId = new Map([...allAnimals, ...extra].map((a) => [a.id, a]));

// [word id, full-body emoji, x %, y %, faces left (mirror when dragged right)]
const P = (id, e, x, y, left = true) => ({ word: byId.get(id), e, x, y, left });

export const scenes = {
  farm: {
    sky: '#bbdefb', ground: '#9ccc65', pond: { left: 6, top: 62, w: 30, h: 26 },
    decor: [['🏡', 84, 26], ['🌾', 62, 28], ['🌳', 12, 26], ['🌻', 46, 30], ['🌳', 30, 24], ['☁️', 26, 7], ['☀️', 92, 8], ['🪵', 70, 92]],
    animals: [
      P('cow', '🐄', 56, 46), P('pig', '🐖', 76, 52), P('horse', '🐎', 40, 46), P('sheep', '🐑', 88, 72),
      P('goat', '🐐', 66, 72), P('chicken', '🐓', 48, 78), P('duck', '🦆', 18, 72), P('frog', '🐸', 30, 82, false),
      P('rabbit', '🐇', 82, 88), P('cat', '🐈', 60, 90), P('dog', '🐕', 40, 64), P('mouse', '🐁', 92, 44),
      P('bird', '🐦', 56, 10), P('bee', '🐝', 74, 12), P('butterfly', '🦋', 40, 14, false),
    ],
  },
  zoo: {
    sky: '#ffe0b2', ground: '#d4e157', pond: { left: 60, top: 60, w: 34, h: 30 },
    decor: [['🌴', 8, 28], ['🌴', 92, 26], ['🪨', 30, 30], ['🌳', 52, 26], ['🌵', 72, 30], ['☀️', 90, 8], ['☁️', 40, 7]],
    animals: [
      P('elephant', '🐘', 20, 50), P('giraffe', '🦒', 38, 40, false), P('zebra', '🦓', 54, 46), P('lion', '🦁', 12, 80, false),
      P('tiger', '🐅', 30, 66, false), P('monkey', '🐒', 48, 62), P('gorilla', '🦍', 30, 88, false), P('camel', '🐪', 84, 44),
      P('rhino', '🦏', 48, 84), P('hippo', '🦛', 70, 72), P('crocodile', '🐊', 84, 84), P('penguin', '🐧', 92, 66, false),
      P('kangaroo', '🦘', 68, 44), P('flamingo', '🦩', 62, 84, false), P('parrot', '🦜', 24, 12), P('snake', '🐍', 6, 62),
    ],
  },
};
