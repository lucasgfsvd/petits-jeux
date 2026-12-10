// The little things standing on the ground, one kind per theme (themes.js
// `deco`): flowers, shells, pines, trees, lanterns, cacti, seaweed, street
// lamps, crystals, autumn trees. Plain shapes; X, Y = screen point of the
// ground under it, T = one tile in pixels, t = time (for what sways).
export function drawDeco(g, kind, X, Y, T, t) {
  if (kind === 'flower') {
    g.fillStyle = '#2e7d32'; g.fillRect(X - 2, Y - T * 0.45, 4, T * 0.45);
    g.fillStyle = '#ff80ab'; g.beginPath(); g.arc(X, Y - T * 0.5, T * 0.16, 0, 7); g.fill();
    g.fillStyle = '#ffeb3b'; g.beginPath(); g.arc(X, Y - T * 0.5, T * 0.07, 0, 7); g.fill();
  } else if (kind === 'shell') {
    g.fillStyle = '#ffab91'; g.beginPath(); g.arc(X, Y - 2, T * 0.18, Math.PI, 0); g.fill();
  } else if (kind === 'pine' || kind === 'tree' || kind === 'maple') {
    g.fillStyle = '#795548'; g.fillRect(X - T * 0.08, Y - T * 0.5, T * 0.16, T * 0.5);
    g.fillStyle = kind === 'pine' ? '#2e7d5b' : kind === 'tree' ? '#66bb6a' : '#ef6c00';
    g.beginPath();
    if (kind === 'pine') { g.moveTo(X - T * 0.45, Y - T * 0.4); g.lineTo(X, Y - T * 1.5); g.lineTo(X + T * 0.45, Y - T * 0.4); } else g.arc(X, Y - T * 0.9, T * 0.5, 0, 7);
    g.fill();
    if (kind === 'maple') { g.fillStyle = '#d84315'; g.beginPath(); g.arc(X + T * 0.18, Y - T * 1.05, T * 0.28, 0, 7); g.fill(); }
  } else if (kind === 'lantern') {
    g.fillStyle = '#3e2f4f'; g.fillRect(X - 2, Y - T * 1.1, 4, T * 1.1);
    g.fillStyle = '#ffe082'; g.beginPath(); g.arc(X, Y - T * 1.15, T * 0.17, 0, 7); g.fill();
  } else if (kind === 'cactus') {
    g.fillStyle = '#558b2f';
    g.beginPath();
    g.roundRect(X - T * 0.13, Y - T * 1.1, T * 0.26, T * 1.1, T * 0.13);
    g.roundRect(X - T * 0.42, Y - T * 0.85, T * 0.18, T * 0.45, T * 0.09);
    g.roundRect(X + T * 0.24, Y - T * 0.95, T * 0.18, T * 0.4, T * 0.09);
    g.rect(X - T * 0.3, Y - T * 0.5, T * 0.2, T * 0.12);
    g.rect(X + T * 0.1, Y - T * 0.6, T * 0.2, T * 0.12);
    g.fill();
  } else if (kind === 'weed') {
    g.strokeStyle = '#2e7d32'; g.lineWidth = T * 0.12; g.lineCap = 'round';
    g.beginPath();
    for (const dx of [-0.15, 0.15]) {
      const sway = Math.sin(t * 1.5 + X * 0.01 + dx * 9) * T * 0.25;
      g.moveTo(X + dx * T, Y);
      g.quadraticCurveTo(X + dx * T - sway, Y - T * 0.6, X + dx * T + sway, Y - T * (1.1 + dx));
    }
    g.stroke();
  } else if (kind === 'lamp') {
    g.fillStyle = 'rgba(255,224,130,.35)'; g.beginPath(); g.arc(X + T * 0.3, Y - T * 1.55, T * 0.42, 0, 7); g.fill();
    g.fillStyle = '#37474f';
    g.fillRect(X - 2.5, Y - T * 1.7, 5, T * 1.7);
    g.fillRect(X - 2.5, Y - T * 1.72, T * 0.4, 5);
    g.fillStyle = '#ffe082'; g.beginPath(); g.arc(X + T * 0.3, Y - T * 1.55, T * 0.14, 0, 7); g.fill();
  } else if (kind === 'crystal') {
    g.fillStyle = '#80deea';
    g.beginPath();
    g.moveTo(X - T * 0.22, Y); g.lineTo(X - T * 0.12, Y - T * 0.55); g.lineTo(X, Y - T * 0.8);
    g.lineTo(X + T * 0.12, Y - T * 0.55); g.lineTo(X + T * 0.22, Y);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.moveTo(X - T * 0.06, Y - T * 0.1); g.lineTo(X, Y - T * 0.7); g.lineTo(X + T * 0.04, Y - T * 0.1); g.fill();
  }
}
