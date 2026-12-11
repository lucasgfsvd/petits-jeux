// The child's speech bubbles, at the front of the table: each shows a picture
// of what is asked (kids can't read) and, in the big world, the sentence
// written small under it. A polite bubble wears a ✨ (the magic word), a rude
// one a grumpy 😠. Tapping a bubble says its sentence. Then the « Merci ! »
// bubble.
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { reqPhrase, askPhrase } from '../../data/phrases-askplease.js';

useStyle('askplease-bubbles', `
.ap-req { position: relative; width: clamp(150px, 24vmin, 210px); min-height: clamp(130px, 21vmin, 180px); padding: 10px 10px 12px;
  border-radius: 40px; background: #fff; border: 6px solid #ffd54f; box-shadow: var(--shadow);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  transition: opacity .3s, scale .3s; }
.ap-req::after { content: ''; position: absolute; left: 50%; bottom: -24px; margin-left: -14px; border: 14px solid transparent;
  border-top: 14px solid #ffd54f; border-bottom: 0; }
.ap-req .ap-pic { font-size: clamp(64px, 12vmin, 100px); line-height: 1; }
.ap-req .ap-badge { position: absolute; right: -14px; top: -16px; font-size: clamp(34px, 6vmin, 48px); line-height: 1;
  background: #fff; border-radius: 50%; padding: 4px; box-shadow: var(--shadow); }
.ap-req .ap-cap { font-size: clamp(14px, 2.2vmin, 18px); line-height: 1.2; color: #5d4037; text-align: center; }
.ap-req.ap-rude { background: #f3eeee; border-color: #bcaaa4; }
.ap-req.ap-rude::after { border-top-color: #bcaaa4; }
.ap-req.ap-rude .ap-pic { font-size: clamp(54px, 10vmin, 84px); filter: saturate(.6); }
.ap-req.ap-merci { border-color: #f48fb1; background: #fff0f6; }
.ap-req.ap-merci::after { border-top-color: #f48fb1; }
.ap-req.ap-on { scale: 1.12; }
.ap-req.ap-off { opacity: 0; scale: .6; pointer-events: none; }
.ap-req.ap-merci:not(.ap-on) .ap-pic { animation: ap-beat .7s ease-in-out infinite alternate; }
@keyframes ap-beat { to { transform: scale(1.12); } }
`);

function bubble({ pic, badge, caption, cls = '' }) {
  const el = h('button', { class: `ap-req ${cls}` },
    h('span', { class: 'ap-pic' }, pic),
    h('span', { class: 'ap-badge' }, badge),
    caption ? h('span', { class: 'ap-cap' }, caption) : null);
  // the entrance as a script animation, so the shared .hint / .wiggle classes stay free
  el.animate([{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' });
  return el;
}

/**
 * Show the request bubbles; resolves with the polite request tapped (after
 * its sentence is said). items: [{ req, rude }]; hint: the item the hand
 * shows; who: papa/maman word; onPick(req): a polite one was tapped;
 * onRude(req): the parent's gentle "hmm".
 */
export function offer(ctx, asks, items, { hint, who, captions, onPick, onRude }) {
  return new Promise((resolve) => {
    let done = false;
    let busy = false;
    const els = items.map((it) => {
      const text = () => (it.rude ? reqPhrase(it.req, 'rude') : reqPhrase(it.req, 'ask', who));
      const el = bubble({ pic: it.req.e, badge: it.rude ? '😠' : '✨', caption: captions && text(), cls: it.rude ? 'ap-rude' : '' });
      el.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done || busy || !ctx.alive) return;
        sfx.tap();
        if (it.rude) {
          busy = true;
          flash(el, 'wiggle');
          await ctx.say(text());
          if (!ctx.alive) return;
          ctx.misses += 1;
          ctx.onWrong?.(); // never a fail: the parent asks for the magic word, the hand shows it
          await onRude(it.req);
          busy = false;
          const polite = els[items.findIndex((o) => o.req === it.req && !o.rude)];
          if (polite && !done) flash(polite, 'hint', 2400);
          return;
        }
        done = true;
        ctx.hintTarget = null;
        el.classList.add('ap-on');
        els.forEach((o) => o !== el && o.classList.add('ap-off'));
        onPick?.(it.req);
        await ctx.say(text());
        resolve(it.req);
      });
      return el;
    });
    asks.replaceChildren(...els);
    ctx.hintTarget = els[items.indexOf(hint)];
  });
}

/** The « Merci ! » bubble: resolves once tapped and the child's thanks are said. */
export function thanks(ctx, asks, { who, captions }) {
  return new Promise((resolve) => {
    const el = bubble({ pic: '🙏', badge: '💖', caption: captions && askPhrase('thanksLabel'), cls: 'ap-merci' });
    let done = false;
    el.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (done || !ctx.alive) return;
      done = true;
      ctx.hintTarget = null;
      sfx.tap();
      el.classList.add('ap-on');
      await ctx.say(askPhrase('thanks', who));
      resolve();
    });
    asks.replaceChildren(el);
    ctx.hintTarget = el;
  });
}
