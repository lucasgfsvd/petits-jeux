// The passport, kept on the iPad (store key 'passport', like the album's
// 'album'): the places stamped so far (each once, first visit first), how many
// flights in all, and where the plane is parked now — the next trip starts
// there. On the map it is a little booklet in the corner: a new stamp thumps
// down onto it; touching it opens it to see every stamp (each says its place).
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { HOME, placeById } from '../../data/flytrip-places.js';
import { ftPhrase } from '../../data/phrases-flytrip.js';
import { get, set } from '../../core/store.js';
import { placePic } from './art.js';

useStyle('flytrip-passport', `
.ft-pass { position: absolute; left: 12px; bottom: 12px; width: 104px; height: 120px; border-radius: 14px; z-index: 8;
  background: linear-gradient(90deg, #1a237e 0 12px, #283593 12px); border: 4px solid #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; color: #ffd54f; font-size: 46px; line-height: 1; }
.ft-pass .n { position: absolute; right: -12px; top: -12px; min-width: 40px; height: 40px; border-radius: 20px; background: #ff7043;
  color: #fff; font: 800 24px/40px system-ui, sans-serif; text-align: center; border: 3px solid #fff; }
.ft-pass.thump { animation: bounce .5s; }
.ft-stamp { position: absolute; width: 150px; height: 150px; border-radius: 50%; border: 8px dashed #e53935; background: #fff;
  padding: 8px; z-index: 30; pointer-events: none; translate: -50% -50%; rotate: -12deg; box-shadow: 0 6px 12px rgba(0,0,0,.25); }
.ft-book { position: absolute; inset: 6% 8%; z-index: 40; border-radius: 26px; background: #fffde7; border: 10px solid #283593;
  box-shadow: 0 12px 30px rgba(0,0,0,.35); display: flex; flex-wrap: wrap; align-content: center; justify-content: center;
  gap: 18px; padding: 24px; overflow: auto; }
.ft-book .st { width: 110px; height: 110px; border-radius: 50%; border: 6px dashed #e53935; padding: 5px; rotate: var(--r); }
.ft-book .st.none { border-color: #cfd8dc; opacity: .5; filter: grayscale(1); }
`);

const state = () => get('passport') || { got: [], at: HOME, n: 0 };

/** Where the plane is parked now (a place). */
export const parkedAt = () => placeById(state().at);

/** Stamp a place: kept for good, and the plane stays parked there. */
export function stampPlace(id) {
  const s = state();
  set('passport', { got: s.got.includes(id) ? s.got : [...s.got, id], at: id, n: (s.n || 0) + 1 });
}

/** The booklet in the corner of the map (touch: open, touch again: close). */
export function makePassport(map, places, say) {
  const n = h('span', { class: 'n' }, String(state().got.length));
  const el = h('button', { class: 'ft-pass', 'aria-label': 'passport' }, '🌍', n);
  let book = null;
  const close = () => { book?.remove(); book = null; };
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.flip();
    if (book) { close(); return; }
    const got = state().got;
    book = h('div', { class: 'ft-book', 'data-tap': '' }, ...places.map((p, i) => {
      const st = h('span', { class: `st${got.includes(p.id) ? '' : ' none'}`, style: { '--r': `${(i % 3) * 8 - 8}deg` } }, placePic(p, '60px'));
      return got.includes(p.id) ? speakable(st, word(p.name)) : st;
    }));
    book.addEventListener('pointerdown', (ev) => { if (ev.target === book) close(); });
    map.append(book);
    say(ftPhrase('passport', got.length));
  });
  map.append(el);
  return {
    el,
    close,
    /** The stamp of this place thumps down onto the booklet. */
    async stamp(ctx, place) {
      close();
      stampPlace(place.id);
      const st = h('div', { class: 'ft-stamp' }, placePic(place, '84px'));
      const m = map.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const to = { x: b.left + b.width / 2 - m.left, y: b.top + b.height / 2 - m.top };
      Object.assign(st.style, { left: `${to.x}px`, top: `${to.y}px` });
      map.append(st);
      const from = `${m.width / 2 - to.x}px ${m.height / 2 - to.y}px`;
      sfx.whoosh(0.5);
      await st.animate([
        { transform: `translate(${from.replace(' ', ',')}) scale(2.2)`, opacity: 0 },
        { transform: `translate(${from.replace(' ', ',')}) scale(1.6)`, opacity: 1, offset: 0.35 },
        { transform: 'translate(0, 0) scale(.6)', opacity: 1 },
      ], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      sfx.drop();
      n.textContent = String(state().got.length);
      el.classList.add('thump');
      ctx.say(ftPhrase('stamp'));
      sfx.chime();
      await sleep(700);
      st.remove();
    },
  };
}
