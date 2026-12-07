// What lies under and over the drawing: a scene behind it (or a saved
// drawing from the gallery, to go on with it), and the black lines of a
// colouring page above it, so paint never covers the lines. The same
// pictures can be painted into a canvas (paint pot, gallery photo).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('studio-backdrop', `
.studio-under, .studio-lines { position: absolute; pointer-events: none; }
.studio-under { inset: 0; width: 100%; height: 100%; object-fit: cover; }
.studio-lines { left: 4%; top: 4%; width: 92%; height: 92%; object-fit: contain; }
.studio-under[hidden], .studio-lines[hidden] { display: none; }
`);

const LINES = 0.92; // a colouring page fills 92% of the paper (see .studio-lines)

function cover(g, img, w, hh) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const k = Math.max(w / iw, hh / ih);
  g.drawImage(img, (w - iw * k) / 2, (hh - ih * k) / 2, iw * k, ih * k);
}

function contain(g, img, w, hh) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const k = Math.min((w * LINES) / iw, (hh * LINES) / ih);
  g.drawImage(img, (w - iw * k) / 2, (hh - ih * k) / 2, iw * k, ih * k);
}

/** paper: the surface (its wrap gets the two pictures around the canvas). */
export function makeBackdrop(paper) {
  const under = h('img', { class: 'studio-under', alt: '', hidden: true, draggable: 'false' });
  const lines = h('img', { class: 'studio-lines', alt: '', hidden: true, draggable: 'false' });
  paper.canvas.before(under);
  paper.canvas.after(lines);
  let current = { under: null, lines: null }; // backdrop items, or null

  function show(img, item) {
    img.hidden = !item;
    if (item) img.src = item.src;
    else img.removeAttribute('src');
  }

  /** Put a scene ('scene'/'photo'), a colouring page ('lines') or nothing ('blank'). Returns the previous state. */
  function set(item) {
    const before = current;
    if (item.kind === 'blank') current = { under: null, lines: null };
    else if (item.kind === 'lines') current = { ...current, lines: item };
    else current = { under: item, lines: item.kind === 'photo' ? null : current.lines };
    show(under, current.under);
    show(lines, current.lines);
    return before;
  }

  /** Go back to a state returned by set() (undo). */
  function restore(state) {
    current = state;
    show(under, current.under);
    show(lines, current.lines);
  }

  const ready = (img) => (img.hidden || img.complete ? Promise.resolve() : img.decode().catch(() => {}));

  return {
    set,
    restore,
    isBlank: () => !current.under && !current.lines,
    state: () => current,
    /** Wait until the pictures can be painted into a canvas. */
    ready: () => Promise.all([ready(under), ready(lines)]),
    drawUnder: (g, w, hh) => { if (current.under && under.complete) cover(g, under, w, hh); },
    drawLines: (g, w, hh) => { if (current.lines && lines.complete) contain(g, lines, w, hh); },
  };
}
