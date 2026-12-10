// The worlds the fox runs through: colours, decorations, the friendly
// creature that walks there and the word list its surprise boxes come from.
// Backdrop (jump/draw-sky.js): `light` sun | moon | planet | dusk | rays,
// `air` (what drifts in it) stars | bubbles | leaves, `back` (the far layer's
// shape) hills | sea | peaks | towers | mesas | city. `float` < 1: lighter
// gravity (under the sea, in space): the fox jumps as high, but floats down
// slowly and so goes further. Played in this order, all of them in turn.
import { fruits, food } from '../../data/words-food.js';
import { farm, wild, sea } from '../../data/words-living.js';
import { vehicles, clothes, music, jobs } from '../../data/words-things.js';
import { sky } from '../../data/words-world.js';

export const THEMES = [
  {
    id: 'meadow', sky: ['#74c8ff', '#e0f5ff'], far: '#b7e08c', near: '#8ccf5a', dirt: '#a06c3c', top: '#5cc04a',
    plat: '#c98b4f', deco: 'flower', foe: '🐌', pool: fruits, light: 'sun',
  },
  {
    id: 'beach', sky: ['#56c3ef', '#fff2cc'], far: '#3fa9e0', near: '#f3d58e', dirt: '#e0b56a', top: '#f8e3a6',
    plat: '#b98a5a', deco: 'shell', foe: '🦀', pool: sea, light: 'sun', back: 'sea',
  },
  {
    id: 'snow', sky: ['#9fc6ee', '#f4f8ff'], far: '#d2e1f2', near: '#edf3fb', dirt: '#8fa3b3', top: '#ffffff',
    plat: '#8fd2ee', deco: 'pine', foe: '🐧', pool: wild, light: 'sun', back: 'peaks',
  },
  {
    id: 'forest', sky: ['#97d8bb', '#f0fbe7'], far: '#5aa469', near: '#3f8f52', dirt: '#6d4c41', top: '#4caf50',
    plat: '#8d6e63', deco: 'tree', foe: '🦔', pool: farm, light: 'sun',
  },
  {
    id: 'night', sky: ['#18215c', '#5662b4'], far: '#2b3580', near: '#3a4592', dirt: '#4b3b5c', top: '#9b87d6',
    plat: '#7e6fb5', deco: 'lantern', foe: '👻', pool: food, light: 'moon', air: 'stars', back: 'towers',
  },
  {
    id: 'desert', sky: ['#ffb74d', '#fff1d0'], far: '#e9b872', near: '#e7a65b', dirt: '#c98a4b', top: '#f3cf8a',
    plat: '#b5652d', deco: 'cactus', foe: '🦎', pool: jobs, light: 'sun', back: 'mesas',
  },
  {
    id: 'reef', sky: ['#4fc3f7', '#0b4f8a'], far: '#1f5f8f', near: '#2a7bb0', dirt: '#c9a66b', top: '#ecd9a0',
    plat: '#ff8a65', deco: 'weed', foe: '🐡', pool: music, light: 'rays', air: 'bubbles', float: 0.6,
  },
  {
    id: 'autumn', sky: ['#ffcc80', '#fff4e0'], far: '#d9773a', near: '#b5512b', dirt: '#6d4c41', top: '#e68a3a',
    plat: '#8d6e63', deco: 'maple', foe: '🐿️', pool: clothes, light: 'sun', air: 'leaves',
  },
  {
    id: 'dusk', sky: ['#5e4fa2', '#ffb27a'], far: '#7d6bb0', near: '#4f6f52', dirt: '#6b7a86', top: '#aab6bf',
    plat: '#d9895b', deco: 'lamp', foe: '🐈', pool: vehicles, light: 'dusk', back: 'city',
  },
  {
    id: 'space', sky: ['#070b24', '#2b1f5e'], far: '#3a2f6b', near: '#4b3f85', dirt: '#7f7a9c', top: '#cfd3ea',
    plat: '#80deea', deco: 'crystal', foe: '👽', pool: sky, light: 'planet', air: 'stars', float: 0.55,
  },
];

let next = Math.floor(Math.random() * THEMES.length);

/** A different world each round, all of them in turn. */
export function nextTheme() {
  const t = THEMES[next % THEMES.length];
  next += 1;
  return t;
}
