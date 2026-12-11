// The recipe card above the kitchen: the dish, then one picture per step —
// the step being done glows, the done ones get a green tick. A child who
// cannot read sees where they are in the recipe; touching a picture says it.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { STEP_PIC, rw } from '../../data/recipes.js';
import { recipePhrase } from '../../data/phrases-recipe.js';

useStyle('recipe-card', `
.rc-card { display: flex; align-items: center; gap: clamp(6px, 1.4vmin, 12px); background: #fff; border-radius: 22px; padding: 6px 12px;
  box-shadow: var(--shadow); }
.rc-card .dish { font-size: clamp(40px, 8vmin, 64px); line-height: 1; padding-right: 8px; border-right: 3px dashed #ffccbc; }
.rc-card .st { position: relative; font-size: clamp(28px, 5.4vmin, 44px); line-height: 1; width: clamp(48px, 8.4vmin, 68px); aspect-ratio: 1;
  display: grid; place-items: center; border-radius: 16px; background: #fff8e1; opacity: .55; }
.rc-card .st.now { opacity: 1; outline: 4px solid #ffd54f; animation: hint 1.4s ease-in-out infinite; }
.rc-card .st.done { opacity: 1; background: #e8f5e9; }
.rc-card .st.done::after { content: '✔'; position: absolute; right: -4px; bottom: -6px; font-size: 22px; color: #43a047; }
`);

/** The words for a step: its phrase key (some depend on the pot or the dish). */
export function sayKey(step) {
  if (step.do === 'add') return { pot: 'addPot', blender: 'addBlender' }[step.into] || 'add';
  if (step.do === 'pour') return { soupbowl: 'pourBowl', glass: 'pourGlass' }[step.into] || 'pour';
  if (step.do === 'top') return step.on === 'tray' ? 'topTray' : 'top';
  return step.do;
}

/** The picture of a step: the first thing put on for a topping step. */
const picOf = (step) => (step.do === 'top' ? rw[step.items[0]].e : STEP_PIC[step.do]);

export function recipeCard(recipe, now) {
  const dish = speakable(h('span', { class: 'dish' }, recipe.e), word(recipe));
  const tiles = recipe.steps.map((s, i) => speakable(
    h('span', { class: `st${i < now ? ' done' : ''}${i === now ? ' now' : ''}` }, picOf(s)),
    () => recipePhrase(sayKey(s)),
  ));
  return h('div', { class: 'rc-card' }, dish, ...tiles);
}
