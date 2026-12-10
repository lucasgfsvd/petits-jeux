// How the customer takes the plate once eaten. Every plate is eaten and
// praised; what changes is the face (in the speech bubble), the hop, the
// sound and the sentence:
//   love  — the dish asked (big world: the order ticket matched): 😍, hearts
//   funny — something silly on it (the odd bowl): 😲 then 😂, a boing
//   more  — nearly empty (under 3 things): 😋 then 🥺🤏, "a bit more?"
//   yum   — the rest (big world, order not matched): 😋, sparkles
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { makePhrase } from '../../data/phrases-make.js';
import { kitchenSfx } from './sounds.js';
import { orderMatches } from './order.js';

useStyle('kitchen-react', `
.k-guest { position: relative; }
.k-guest .who.k-love { animation: k-hop .45s ease-out 3; }
.k-guest .who.k-funny { animation: k-shake .22s 5; }
.k-guest .who.k-more { animation: k-tilt 1.2s ease-in-out; }
.k-guest .who.k-yum { animation: k-hop .5s ease-out 2; }
@keyframes k-hop { 50% { transform: translateY(-26px) scale(1.08); } }
@keyframes k-shake { 25% { transform: rotate(-12deg); } 75% { transform: rotate(12deg); } }
@keyframes k-tilt { 40%, 70% { transform: rotate(-16deg) translateX(-6px); } }
.k-bubble.k-face { font-size: 64px; animation: k-pop .3s ease-out; }
@keyframes k-pop { from { transform: scale(.4); } }
.k-float { position: absolute; left: 50%; top: -10px; font-size: 40px; margin-left: -20px; pointer-events: none; z-index: 5; animation: k-up 1.5s ease-out forwards; }
@keyframes k-up { to { transform: translate(var(--dx), -150px) scale(1.3); opacity: 0; } }
`);

const total = (counts) => [...counts.values()].reduce((a, b) => a + b, 0);

/** What the customer thinks of the plate: { kind, odd?, matched? }. */
export function judge(plate, order, ingredients) {
  const odd = ingredients.find((i) => i.odd && plate.counts.get(i.id));
  if (odd) return { kind: 'funny', odd };
  if (order && orderMatches(order, plate.counts)) return { kind: 'love', matched: true };
  if (total(plate.counts) < 3) return { kind: 'more' };
  return { kind: order ? 'yum' : 'love' };
}

const FACES = { love: ['😍'], funny: ['😲', '😂'], more: ['😋', '🥺🤏'], yum: ['😋'] };
const FLOATS = { love: '💕', funny: '❗', more: '🤏', yum: '✨' };

const SOUND = {
  love: () => { sfx.fanfare(); confetti(40); },
  funny: () => kitchenSfx.boing(),
  more: () => kitchenSfx.hmm(),
  yum: () => sfx.good(),
};

function sentence(v) {
  if (v.kind === 'funny') return makePhrase('funny', v.odd);
  if (v.kind === 'love') return makePhrase(v.matched ? 'orderDone' : 'love');
  return makePhrase(v.kind);
}

/** Little things rising from the customer (hearts, ❗…). */
function rise(who, pic, n = 5) {
  const guest = who.parentElement;
  for (let i = 0; i < n; i++) {
    const f = h('span', { class: 'k-float', style: { '--dx': `${(i - (n - 1) / 2) * 34}px`, animationDelay: `${i * 0.12}s` } }, pic);
    guest.append(f);
    setTimeout(() => f.remove(), 1800 + i * 120);
  }
}

/** Show the customer's reaction; resolves once the sentence is said. */
export async function react(ctx, { who, bubble }, v) {
  const [face, then] = FACES[v.kind];
  bubble.classList.add('k-face');
  bubble.replaceChildren(face);
  who.classList.add(`k-${v.kind}`);
  SOUND[v.kind]();
  rise(who, FLOATS[v.kind], v.kind === 'more' ? 1 : 5);
  if (v.kind === 'yum') sparkle(who, 12);
  const said = ctx.say(sentence(v));
  if (then) {
    await sleep(900);
    bubble.replaceChildren(then);
  }
  await said;
}
