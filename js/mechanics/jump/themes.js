// The worlds the fox runs through: colours, decorations, the friendly
// creature that walks there and the word list its surprise boxes come from.
import { fruits, food } from '../../data/words-food.js';
import { farm, wild, sea } from '../../data/words-living.js';

export const THEMES = [
  {
    id: 'meadow', sky: ['#74c8ff', '#e0f5ff'], far: '#b7e08c', near: '#8ccf5a', dirt: '#a06c3c', top: '#5cc04a',
    plat: '#c98b4f', deco: 'flower', foe: '🐌', pool: fruits,
  },
  {
    id: 'beach', sky: ['#56c3ef', '#fff2cc'], far: '#3fa9e0', near: '#f3d58e', dirt: '#e0b56a', top: '#f8e3a6',
    plat: '#b98a5a', deco: 'shell', foe: '🦀', pool: sea,
  },
  {
    id: 'snow', sky: ['#9fc6ee', '#f4f8ff'], far: '#d2e1f2', near: '#edf3fb', dirt: '#8fa3b3', top: '#ffffff',
    plat: '#8fd2ee', deco: 'pine', foe: '🐧', pool: wild,
  },
  {
    id: 'forest', sky: ['#97d8bb', '#f0fbe7'], far: '#5aa469', near: '#3f8f52', dirt: '#6d4c41', top: '#4caf50',
    plat: '#8d6e63', deco: 'tree', foe: '🦔', pool: farm,
  },
  {
    id: 'night', sky: ['#18215c', '#5662b4'], far: '#2b3580', near: '#3a4592', dirt: '#4b3b5c', top: '#9b87d6',
    plat: '#7e6fb5', deco: 'lantern', foe: '👻', pool: food, dark: true,
  },
];

let next = Math.floor(Math.random() * THEMES.length);

/** A different world each round, all of them in turn. */
export function nextTheme() {
  const t = THEMES[next % THEMES.length];
  next += 1;
  return t;
}
