// A photo of the whole page for the gallery: scene, drawing, colouring
// lines and stickers flattened into one JPEG (at most WIDTH px wide).
const WIDTH = 1000;

/** paper, backdrop, stickers: the studio parts. Resolves to a JPEG Blob (or null). */
export async function snapshot(paper, backdrop, stickers) {
  await backdrop.ready();
  const r = paper.wrap.getBoundingClientRect();
  const k = Math.min(1, WIDTH / r.width);
  const c = document.createElement('canvas');
  c.width = Math.round(r.width * k);
  c.height = Math.round(r.height * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(k, k);
  backdrop.drawUnder(g, r.width, r.height);
  g.drawImage(paper.canvas, 0, 0, r.width, r.height);
  backdrop.drawLines(g, r.width, r.height);
  for (const s of stickers.list()) {
    g.save();
    g.translate(s.x, s.y);
    g.rotate((s.rot * Math.PI) / 180);
    if (s.img) {
      if (!s.img.complete) await s.img.decode().catch(() => {});
      g.drawImage(s.img, -s.size / 2, -s.size / 2, s.size, s.size);
    } else {
      g.font = `${s.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s.item.e, 0, 0);
    }
    g.restore();
  }
  return new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.85));
}
