// SVG helpers for the dress-up character: patterns (sequins, stripes, stars)
// collected while drawing, then written once in <defs>.

export function makeDefs() {
  const defs = new Map();
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
    return `rgb(${c.join(',')})`;
  };

  /** The fill for a piece of cloth: plain colour, or a pattern by `deco`. */
  function fill(look, color = look.color) {
    const deco = look.deco;
    if (deco === 'sequin') {
      const id = `sq${color.slice(1)}`;
      defs.set(id, `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse">
<rect width="9" height="9" fill="${color}"/><circle cx="2.5" cy="2.5" r="2.2" fill="#fff" opacity=".55"/>
<circle cx="7" cy="7" r="2.2" fill="${shade(color, 1.25)}"/><circle cx="7" cy="2.5" r="1.4" fill="${shade(color, 0.8)}"/></pattern>`);
      return `url(#${id})`;
    }
    if (deco === 'stripes') {
      const id = `st${color.slice(1)}${look.color2.slice(1)}`;
      defs.set(id, `<pattern id="${id}" width="10" height="14" patternUnits="userSpaceOnUse">
<rect width="10" height="14" fill="${color}"/><rect y="8" width="10" height="6" fill="${look.color2}"/></pattern>`);
      return `url(#${id})`;
    }
    return color;
  }

  /** Small decorations drawn on top of a body piece (x, y = its centre). */
  function deco(look, x, y) {
    switch (look.deco) {
      case 'heart': return `<path d="M${x} ${y + 12} C${x - 18} ${y} ${x - 12} ${y - 12} ${x} ${y - 4} C${x + 12} ${y - 12} ${x + 18} ${y} ${x} ${y + 12}Z" fill="#e53935"/>`;
      case 'number': return `<text x="${x}" y="${y + 12}" font-size="34" font-weight="900" text-anchor="middle" fill="${look.color2}" font-family="system-ui">10</text>`;
      case 'buttons': return [y - 22, y, y + 22].map((yy) => `<circle cx="${x}" cy="${yy}" r="4" fill="#5d4037"/>`).join('');
      case 'star': return star(x, y, 20, look.color2);
      case 'stars': return [[-18, -18], [16, -8], [-10, 16], [20, 22]].map(([dx, dy]) => star(x + dx, y + dy, 7, '#fff59d')).join('');
      case 'flowers': return [[-20, -10], [18, -2], [-6, 20], [24, 30], [-26, 34]].map(([dx, dy]) => flower(x + dx, y + dy)).join('');
      case 'sparkle': return [[-22, -6], [20, 10], [0, 32], [-16, 50]].map(([dx, dy]) => star(x + dx, y + dy, 5, '#fff')).join('');
      case 'shine': return `<path d="M${x - 20} ${y - 10} l10 -14 M${x + 10} ${y + 20} l10 -14" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
      default: return '';
    }
  }

  const html = () => `<defs>${[...defs.values()].join('')}</defs>`;
  return { fill, deco, html, shade };
}

export function star(cx, cy, r, color) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${color}"/>`;
}

export function flower(cx, cy) {
  const petals = [0, 72, 144, 216, 288].map((a) => {
    const r = (a * Math.PI) / 180;
    return `<circle cx="${(cx + Math.cos(r) * 4).toFixed(1)}" cy="${(cy + Math.sin(r) * 4).toFixed(1)}" r="3.2" fill="#f48fb1"/>`;
  }).join('');
  return `${petals}<circle cx="${cx}" cy="${cy}" r="2.4" fill="#ffd54f"/>`;
}
