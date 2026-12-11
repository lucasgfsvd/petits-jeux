// Les mots magiques / おねがい できるかな: papa or maman sits at the kitchen
// table. The child taps a request bubble (a picture: milk, a cookie, a hug…),
// which says the polite sentence (« Est-ce que je peux avoir du lait, s'il te
// plaît, papa ? »). The parent pulls a silly face with a funny soft sound,
// answers kindly (sometimes with a silly first answer), and the thing asked
// flies over to the child's tray. Then the « Merci ! » bubble → « De rien ! ».
// opts.big (5-year-old): sometimes a rude bubble (« Du lait ! » 😠) beside the
// polite one (✨): tapping it makes the parent ask for the magic word (never a
// fail); and a choice between several requests. Small world: one or two
// bubbles, all polite. Parts in ./askplease/.
import { sleep, pickOne, shuffle, sample } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { sparkle } from '../core/celebrate.js';
import { PARENTS, REQUESTS, askPhrase, reqPhrase } from '../data/phrases-askplease.js';
import { makeParent } from './askplease/parent.js';
import { sillyFace, listen, puzzled, hmm, happy } from './askplease/faces.js';
import { drawScene, showSay, notThis, flyGift } from './askplease/scene.js';
import { offer, thanks } from './askplease/bubbles.js';
import { apSfx } from './askplease/sounds.js';

const STAR = 5; // the tray empties after a star's worth of gifts

/** What lasts from round to round while the game is open. */
const state = (ctx) => (ctx._ap ||= { n: 0, who: pickOne(['papa', 'maman']), got: [], last: null, face: null });

/** This round's bubbles: { items: [{ req, rude }], key (the instruction), hint (what the hand shows) }. */
function plan(ctx, st, big) {
  const pool = REQUESTS.filter((r) => (big || r.small) && r !== st.last);
  if (!big) {
    const items = sample(pool, pickOne(ctx.lv([[1, 1, 2], [1, 2, 2], [2]]))).map((req) => ({ req }));
    return { items, key: 'askNice' };
  }
  // the first round after opening always shows the magic word
  if (st.n === 0 || Math.random() < ctx.lv([0.5, 0.55, 0.6])) {
    const [req, other] = sample(pool, 2);
    const hint = { req };
    const items = [{ req, rude: true }, hint];
    if (ctx.level >= 2 && Math.random() < 0.5) items.push({ req: other });
    return { items: shuffle(items), key: 'askMagic', hint };
  }
  return { items: sample(pool, ctx.lv([2, 2, 3])).map((req) => ({ req })), key: 'askWhich' };
}

/** Touching the parent (when nothing else is going on): a giggle and a grin. */
function tickle(parent, calm) {
  if (!calm()) return;
  apSfx.giggle();
  parent.set({ eyes: 'happy', mouth: 'grin', cheeks: 'blush' });
  parent.anim('ap-shake', 700);
  setTimeout(() => calm() && parent.set(), 900);
}

/** The rude bubble: hmm… and the magic word? */
async function magicWord(ctx, parent, scene) {
  hmm(parent);
  showSay(scene, '✨', '❓');
  // the face stays long enough to be seen, even with the voice off
  await Promise.all([ctx.say(askPhrase('magicWord')), sleep(1600)]);
  await sleep(300);
  parent.set();
  showSay(scene);
}

/** The parent's answer: maybe a silly one first, then the kind one while the gift flies over. */
async function answer(ctx, parent, scene, req, magic) {
  if (magic) {
    parent.set({ eyes: 'happy', brows: 'up', mouth: 'grin' });
    showSay(scene, '✨', '👍');
    await Promise.all([ctx.say(askPhrase('magicFound')), sleep(1000)]);
  }
  if (!ctx.alive) return;
  if (Math.random() < 0.45) {
    puzzled(parent);
    showSay(scene, req.odd, '❓');
    const said = ctx.say(reqPhrase(req, 'silly'));
    await sleep(1300);
    showSay(scene, notThis(req.odd), '😄');
    parent.set({ eyes: 'happy', mouth: 'grin' });
    apSfx.giggle();
    await said;
    if (!ctx.alive) return;
  }
  parent.set({ mouth: 'grin', cheeks: 'blush' });
  showSay(scene, req.gift, '❤️');
  const said = ctx.say(`${askPhrase('yes')} ${reqPhrase(req, 'give')}`);
  await sleep(300);
  await Promise.all([said, flyGift(scene, parent, req.gift)]);
}

export async function round(ctx) {
  const st = state(ctx);
  const big = !!ctx.opts.big;
  if (st.got.length >= STAR) st.got = [];
  st.who = st.who === 'papa' ? 'maman' : 'papa'; // papa and maman take turns
  const who = word(PARENTS[st.who]);
  const parent = makeParent(st.who);
  const scene = drawScene(ctx, parent, st.got);
  let busy = false;
  let magic = false;
  const calm = () => ctx.alive && !busy;
  parent.el.addEventListener('pointerdown', () => tickle(parent, calm));

  const p = plan(ctx, st, big);
  const polite = p.items.filter((it) => !it.rude);
  const hint = p.hint || pickOne(polite);
  ctx.ask(() => askPhrase(p.key, who), { picture: `✨${polite.map((it) => it.req.e).join('')}` });
  const req = await offer(ctx, scene.asks, p.items, {
    hint,
    who,
    captions: big,
    onPick: () => { busy = true; listen(parent); },
    onRude: async () => { busy = true; magic = true; await magicWord(ctx, parent, scene); busy = false; },
  });
  if (!ctx.alive) return;

  st.face = await sillyFace(parent, st.face, () => ctx.say(askPhrase('sneeze')));
  if (!ctx.alive) return;
  await answer(ctx, parent, scene, req, magic);
  if (!ctx.alive) return;

  parent.set();
  showSay(scene);
  ctx.ask(() => askPhrase('sayThanks', who), { picture: '🙏' });
  await thanks(ctx, scene.asks, { who, captions: big });
  if (!ctx.alive) return;
  happy(parent);
  apSfx.love();
  sparkle(parent.el, 10);
  showSay(scene, '❤️');
  await ctx.say(askPhrase('welcome'));
  st.got.push(req.gift);
  st.last = req;
  st.n += 1;
  await sleep(500);
}
