// How a story is written. A story is plain data:
//   { id, cover: '🐱', title: T(fr, ja), pages: [page…], quiz: [ask…] }
// page(bg, text, props): bg is a scene backdrop (see BACKDROPS in
//   js/mechanics/story/scene.js), text is read aloud, props are the things on it.
// prop(e, x, y, word, extra): an emoji at (x%, y%) of the scene. Touching it
//   plays its animation and says `says` (if given) or "C'est <word> !".
//   extra: { says: T, size: 1 (×), anim: 'hop'|'spin'|'shake'|'grow', enter: 'left'|'right'|'top'|'bottom', flip: true }
// ask(question, choices, answer): a quiz question; choices are W(e, fr, ja).
// Japanese text avoids the particle は (the iPad voice may read it "ha").

export const T = (fr, ja) => ({ fr, ja });
export const W = (e, fr, ja) => ({ e, fr, ja });
export const prop = (e, x, y, word, extra = {}) => ({ e, x, y, word, ...extra });
export const page = (bg, text, props = []) => ({ bg, text, props });
export const ask = (q, choices, answer = 0) => ({ q, choices, answer });
