// "Il est trois heures" — tap the clock that shows that time.
// opts: half [per level: allow ":30"], quarter [per level: allow ":15"/":45"],
//       digital [per level: show a digital clock instead of saying the time], n [per level]
import { h, randInt, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { useStyle } from '../core/style.js';
import { findClock, timeText, sameClock } from '../data/phrases-time.js';

useStyle('clock', `
.clock-face { width: 88%; display: block; }
.clock-face svg { width: 100%; height: auto; display: block; }
.clock-lcd { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: clamp(64px, 14vmin, 120px); font-weight: 800;
  color: #76ff03; background: #263238; padding: 8px 34px; border-radius: 22px; letter-spacing: 4px;
  box-shadow: inset 0 0 0 6px #37474f, var(--shadow); }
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
${hand(m * 6, 34, 3.5, '#e53935')}${hand(hourAngle, 22, 6, '#3e2723')}
<circle cx="50" cy="50" r="4" fill="#3e2723"/></svg>`,
  });
}

const key = (t) => `${t.hr}:${t.m}`;

function randomTime(half, quarter) {
  const mins = [0];
  if (half) mins.push(30);
  if (quarter) mins.push(15, 45);
  return { hr: randInt(1, 12), m: mins[randInt(0, mins.length - 1)] };
}

// Where the hour hand points, in hours (2:45 points almost at 3).
const hourPos = (t) => t.hr % 12 + t.m / 60;
const ringDist = (a, b) => Math.min(Math.abs(a - b), 12 - Math.abs(a - b));
/** Two clocks look too alike when both hands sit close together (e.g. 2:45 and 3:30). */
const alike = (a, b) => a.m === b.m ? a.hr === b.hr : ringDist(hourPos(a), hourPos(b)) < 1 && Math.abs(a.m - b.m) < 20;

export async function round(ctx) {
  const o = ctx.opts;
  const half = ctx.lv(o.half || [false]);
  const quarter = ctx.lv(o.quarter || [false]);
  const digital = ctx.lv(o.digital || [false]);
  const n = ctx.lv(o.n || [2, 3, 3]);
  let target = randomTime(half, quarter);
  while (key(target) === ctx.last) target = randomTime(half, quarter);
  ctx.last = key(target);
  const times = [target];
  while (times.length < n) {
    const t = randomTime(half, quarter);
    // never two clocks with the same hour (or hands that look nearly the same)
    if (!times.some((x) => x.hr === t.hr || alike(x, t))) times.push(t);
  }
  if (digital) {
    const mm = String(target.m).padStart(2, '0');
    ctx.stage.append(speakable(h('div', { class: 'clock-lcd' }, `${target.hr}:${mm}`), timeText(target.hr, target.m)));
    ctx.ask(() => sameClock());
  } else {
    ctx.ask(() => findClock(target.hr, target.m));
  }
  await choose(ctx, {
    items: shuffle(times),
    correct: target,
    render: (t) => clockSvg(t),
    onWrong: (t) => timeText(t.hr, t.m),
    after: (t) => timeText(t.hr, t.m),
  });
}
