// "Il est trois heures" — tap the clock that shows that time.
// opts: half [per level: allow ":30"], n [per level]
import { h, randInt, shuffle } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { useStyle } from '../core/style.js';
import { findClock, timeText } from '../data/phrases-time.js';

useStyle('clock', `
.clock-face { width: 88%; display: block; }
.clock-face svg { width: 100%; height: auto; display: block; }
`);

function hand(angle, len, width, color) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const x = 50 + Math.cos(rad) * len;
  const y = 50 + Math.sin(rad) * len;
  return `<line x1="50" y1="50" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function clockSvg({ hr, m }) {
  let marks = '';
  for (let i = 1; i <= 12; i++) {
    const rad = ((i * 30 - 90) * Math.PI) / 180;
    const x = 50 + Math.cos(rad) * 36;
    const y = 50 + Math.sin(rad) * 36 + 3.5;
    marks += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="10" font-weight="700" text-anchor="middle" fill="#3e2723">${i}</text>`;
  }
  const hourAngle = (hr % 12) * 30 + m / 2;
  return h('span', {
    class: 'clock-face',
    html: `<svg viewBox="0 0 100 100" aria-hidden="true">
<circle cx="50" cy="50" r="46" fill="#fffde7" stroke="#ff8f00" stroke-width="4"/>${marks}
${hand(hourAngle, 22, 6, '#3e2723')}${hand(m * 6, 34, 3.5, '#e53935')}
<circle cx="50" cy="50" r="4" fill="#3e2723"/></svg>`,
  });
}

const key = (t) => `${t.hr}:${t.m}`;

function randomTime(half) {
  return { hr: randInt(1, 12), m: half && Math.random() < 0.5 ? 30 : 0 };
}

export async function round(ctx) {
  const half = ctx.lv(ctx.opts.half || [false]);
  const n = ctx.lv(ctx.opts.n || [2, 3, 3]);
  let target = randomTime(half);
  while (key(target) === ctx.last) target = randomTime(half);
  ctx.last = key(target);
  const times = [target];
  while (times.length < n) {
    const t = randomTime(half);
    // never two clocks with the same hour hand position nearby
    if (!times.some((o) => o.hr === t.hr)) times.push(t);
  }
  ctx.ask(() => findClock(target.hr, target.m));
  await choose(ctx, {
    items: shuffle(times),
    correct: target,
    render: (t) => clockSvg(t),
    after: (t) => timeText(t.hr, t.m),
  });
}
