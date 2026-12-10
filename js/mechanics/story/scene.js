// One story page's picture: a backdrop and touchable props.
// A prop is button > .fl (mirroring) > .em (animations), so a mirrored
// character keeps facing its way while it hops.
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { lang } from '../../core/i18n.js';
import { phrase } from '../../data/phrases.js';
import { makeDraggable } from '../../core/grab.js';

export const BACKDROPS = {
  meadow: 'linear-gradient(#bbdefb 0 35%, #9ccc65 35%)',
  garden: 'linear-gradient(#e1f5fe 0 40%, #8d6e63 40% 48%, #7cb342 48%)',
  forest: 'linear-gradient(#c8e6c9 0 30%, #558b2f 30%)',
  home: 'linear-gradient(#fff3e0 0 70%, #bcaaa4 70%)',
  bedroom: 'linear-gradient(#e8eaf6 0 70%, #9fa8da 70%)',
  night: 'linear-gradient(#1a237e, #4a148c)',
  sky: 'linear-gradient(#4fc3f7, #e1f5fe)',
  sea: 'linear-gradient(#81d4fa 0 40%, #0288d1 40%)',
  beach: 'linear-gradient(#81d4fa 0 35%, #039be5 35% 55%, #ffe082 55%)',
  rain: 'linear-gradient(#90a4ae, #cfd8dc 60%, #8bc34a 60%)',
  market: 'linear-gradient(#ffecb3 0 60%, #d7ccc8 60%)',
  airport: 'linear-gradient(#e3f2fd 0 60%, #b0bec5 60%)',
  snow: 'linear-gradient(#e3f2fd 0 45%, #ffffff 45%)',
  autumn: 'linear-gradient(#fff3e0 0 40%, #ffb74d 40%)',
  farm: 'linear-gradient(#b3e5fc 0 40%, #aed581 40% 78%, #a1887f 78%)',
  dawn: 'linear-gradient(#ffcc80, #fff3e0 40%, #aed581 40% 78%, #a1887f 78%)',
  castle: 'linear-gradient(#b0bec5 0 68%, #795548 68%)',
  dark: 'linear-gradient(#263238, #37474f 70%, #212121 70%)',
  party: 'linear-gradient(#fce4ec 0 68%, #f48fb1 68%)',
  laundry: 'linear-gradient(#e0f7fa 0 68%, #80cbc4 68%)',
  socks: 'linear-gradient(#f8bbd0, #e1bee7 40%, #b3e5fc 40% 70%, #fff59d 70%)',
  pond: 'linear-gradient(#c8e6c9 0 35%, #81c784 35% 55%, #4fc3f7 55% 90%, #81c784 90%)',
  bakery: 'linear-gradient(#ffe0b2 0 64%, #a1887f 64%)',
  space: 'radial-gradient(circle at 30% 25%, #3949ab, #1a1a40 55%, #05050f)',
  mars: 'linear-gradient(#1a1a40 0 45%, #d84315 45%, #8d2a0b)',
};

useStyle('story-scene', `
.st-scene { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); min-height: 0; }
.st-prop { position: absolute; transform: translate(-50%, -50%); line-height: 1; padding: 6px;
  min-width: 88px; min-height: 88px; display: flex; align-items: center; justify-content: center; }
.st-prop .fl { display: block; }
.st-prop.flip .fl { transform: scaleX(-1); }
.st-prop .em { display: block; font-size: calc(clamp(54px, 11vmin, 104px) * var(--s, 1)); }
.st-prop.hop .em { animation: st-hop .6s; }
.st-prop.spin .em { animation: st-spin .8s; }
.st-prop.shake .em { animation: st-shake .6s; }
.st-prop.grow .em { animation: st-grow .8s; }
.st-prop.invite .em { animation: st-invite 1.2s ease-in-out 2; }
@keyframes st-hop { 40% { transform: translateY(-30%); } }
@keyframes st-spin { to { transform: rotate(360deg); } }
@keyframes st-shake { 25% { transform: rotate(-12deg); } 75% { transform: rotate(12deg); } }
@keyframes st-grow { 50% { transform: scale(1.4); } }
@keyframes st-invite { 50% { transform: scale(1.12); } }
.st-enter-left { animation: st-in-left 1.2s ease-out both; }
.st-enter-right { animation: st-in-right 1.2s ease-out both; }
.st-enter-top { animation: st-in-top 1.2s ease-out both; }
.st-enter-bottom { animation: st-in-bottom 1.2s ease-out both; }
@keyframes st-in-left { from { left: -15%; } }
@keyframes st-in-right { from { left: 115%; } }
@keyframes st-in-top { from { top: -15%; } }
@keyframes st-in-bottom { from { top: 115%; } }
`);

/** Draw a page's picture; returns { el, props } (props: their elements). */
export function drawScene(ctx, page) {
  const el = h('div', { class: 'st-scene', style: { background: BACKDROPS[page.bg] || BACKDROPS.meadow } });
  const props = page.props.map((p) => {
    const cls = ['st-prop', p.flip ? 'flip' : '', p.enter ? `st-enter-${p.enter}` : ''].join(' ');
    const node = h('button', { class: cls, style: { left: `${p.x}%`, top: `${p.y}%`, '--s': p.size || 1 } }, h('span', { class: 'fl' }, h('span', { class: 'em', style: p.hue == null ? null : { filter: `sepia(1) saturate(4) hue-rotate(${p.hue}deg)` } }, p.e)));
    const talk = () => {
      sfx.pop();
      flash(node, p.anim || 'hop', 900);
      const said = p.says ? p.says[lang()] : (p.word ? phrase('itIs', p.word[lang()]) : null);
      if (said) ctx.say(said);
    };
    // Tap: it moves and talks. Drag: carry it around the page (it stays there).
    makeDraggable(node, {
      area: el,
      onTap: talk,
      onPick: () => {
        node.className = node.className.replace(/\bst-enter-\w+/, ''); // stop the walk-in animation
        talk();
      },
      onDrop: () => { sfx.drop(); return true; },
    });
    el.append(node);
    return node;
  });
  return { el, props };
}

/** After the page is read, the props pulse to say "touch me". */
export function invite(props) {
  props.forEach((p, i) => setTimeout(() => flash(p, 'invite', 2500), i * 250));
}
