// How a story is written. A story is plain data:
//   { id, cover: '🐱', title: T(fr, ja), pages: [page…], quiz: [ask…] }
// page(bg, text, props): bg is a scene backdrop (see BACKDROPS in
//   js/mechanics/story/scene.js), text is read aloud, props are the things on it.
// prop(e, x, y, word, extra): an emoji at (x%, y%) of the scene. Touching it
//   plays its animation and says `says` (if given) or "C'est <word> !".
//   extra: { says: T, size: 1 (×), anim: 'hop'|'spin'|'shake'|'grow', enter: 'left'|'right'|'top'|'bottom', flip: true,
//   hue: colours a pale emoji (a sock…): -35 red, 20 yellow, 85 green, 185 blue, 245 violet }
// ask(question, choices, answer): a quiz question; choices are W(e, fr, ja).
// Long stories:
// chapter(title, page): this page starts a chapter; its number and title are
//   said before the page. A story with chapters keeps a bookmark: opening it
//   again asks "carry on or start again?".
// choice(bg, text, [option…], props): the text asks a question and the child
//   touches one of the big pictures; option(e, word, [page…]) is a branch whose
//   pages play next, then the story goes on after the choice page. Branch
//   pages are plain pages (no choice or chapter inside a branch).
// Japanese text avoids the particle は (the iPad voice may read it "ha").

export const T = (fr, ja) => ({ fr, ja });
export const W = (e, fr, ja) => ({ e, fr, ja });
export const prop = (e, x, y, word, extra = {}) => ({ e, x, y, word, ...extra });
export const page = (bg, text, props = []) => ({ bg, text, props });
export const ask = (q, choices, answer = 0) => ({ q, choices, answer });
export const chapter = (title, pg) => ({ ...pg, chapter: title });
export const option = (e, word, pages) => ({ e, word, pages });
export const choice = (bg, text, options, props = []) => ({ bg, text, props, options });
