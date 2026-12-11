// Super Araignée, our own spider-powered hero (no film or comic character):
// a round little kid in a purple suit with yellow gloves, boots and belt,
// round yellow-rimmed goggles, two springy antennae and a small yellow
// spider badge on the chest. Drawn here in SVG.
// Moves: a tap swings the hero there on a web line (a dip like a pendulum,
// the line hooked above); dragging makes it follow the finger, hanging from
// a line hooked above it. Positions are px in the city; play.js runs the
// frame loop and calls step(dt) / draw().
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { shSfx } from './sounds.js';

useStyle('sh-hero', `
.sh-hero { position: absolute; left: 0; top: 0; z-index: 20; pointer-events: none; width: clamp(96px, 16vmin, 140px); aspect-ratio: 100 / 120; }
.sh-hero svg { display: block; width: 100%; height: 100%; overflow: visible; transform-origin: 50% 20%; }
.sh-hero.idle svg { animation: sh-idle 1.1s ease-in-out infinite alternate; }
@keyframes sh-idle { to { translate: 0 -5%; } }
.sh-hero.fly svg { rotate: var(--tilt, 0deg); }
.sh-hero.left svg { scale: -1 1; }
.sh-hero.shoot svg { animation: sh-shoot .35s ease-out; }
@keyframes sh-shoot { 40% { scale: 1.15; } }
.sh-hero.left.shoot svg { animation-name: sh-shoot-l; }
@keyframes sh-shoot-l { 0%, 100% { scale: -1 1; } 40% { scale: -1.15 1.15; } }
.sh-hero.cheer svg { animation: sh-cheer .4s ease-in-out 4 alternate; }
@keyframes sh-cheer { to { translate: 0 -18%; } }
.sh-web { position: absolute; left: 0; top: 0; width: 1000px; height: 4px; margin-top: -2px; transform-origin: 0 50%; z-index: 19;
  pointer-events: none; background: #fff; border-radius: 2px; box-shadow: 0 0 0 1px rgba(90,60,140,.35); opacity: 0; }
.sh-web.on { opacity: 1; }
`);

const SVG = `<svg viewBox="0 0 100 120" aria-hidden="true">
<path d="M38 14 Q30 2 24 4 M62 14 Q70 2 76 4" stroke="#6a1b9a" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="24" cy="4" r="4" fill="#ffd600"/><circle cx="76" cy="4" r="4" fill="#ffd600"/>
<path d="M30 62 L16 82" stroke="#7b1fa2" stroke-width="11" stroke-linecap="round"/><circle cx="15" cy="84" r="7" fill="#ffd600"/>
<path d="M70 62 L86 46" stroke="#7b1fa2" stroke-width="11" stroke-linecap="round"/><circle cx="87" cy="44" r="7" fill="#ffd600"/>
<path d="M41 96 L38 112 M59 96 L62 112" stroke="#7b1fa2" stroke-width="12" stroke-linecap="round"/>
<ellipse cx="37" cy="114" rx="9" ry="5" fill="#ffd600"/><ellipse cx="63" cy="114" rx="9" ry="5" fill="#ffd600"/>
<rect x="28" y="54" width="44" height="46" rx="18" fill="#8e24aa"/>
<rect x="28" y="88" width="44" height="7" fill="#ffd600"/>
<circle cx="50" cy="71" r="10" fill="#ffd600"/>
<g stroke="#4a148c" stroke-width="1.8" stroke-linecap="round"><path d="M46 68 L40 64 M46 71 L39 71 M46 74 L40 78 M54 68 L60 64 M54 71 L61 71 M54 74 L60 78"/></g>
<ellipse cx="50" cy="71" rx="4" ry="5" fill="#4a148c"/>
<circle cx="50" cy="34" r="25" fill="#9c27b0"/>
<path d="M27 30 Q50 18 73 30" stroke="#ffd600" stroke-width="4" fill="none"/>
<circle cx="39" cy="34" r="9" fill="#4dd0e1" stroke="#ffd600" stroke-width="4"/><circle cx="61" cy="34" r="9" fill="#4dd0e1" stroke="#ffd600" stroke-width="4"/>
<circle cx="41" cy="36" r="3.4" fill="#263238"/><circle cx="63" cy="36" r="3.4" fill="#263238"/>
<circle cx="36" cy="31" r="2" fill="#fff"/><circle cx="58" cy="31" r="2" fill="#fff"/>
<path d="M42 48 Q50 54 58 48" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

/** The hero drawn small, for the picture bubble. */
export const heroArt = () => h('span', { html: SVG }).firstChild;

const SWING_MS = 620;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));

/** → hero: { el, x, y, swingTo, follow, release, step(dt) → moved?, draw(), cheer() } */
export function makeHero(city, start, bounds) {
  const el = h('div', { class: 'sh-hero idle', html: SVG });
  const web = h('div', { class: 'sh-web' });
  city.append(web, el);
  const hero = { el, x: start.x, y: start.y, mode: 'idle', facing: 1 };
  let swing = null; // { a, c, b, anchor, t }
  let anchor = null; // where the web line is hooked
  let goal = null; // the finger, while dragging
  let size = { w: 0, h: 0 }; // the hero's box, read once

  const clamp = (p) => ({ x: Math.min(bounds().r, Math.max(bounds().l, p.x)), y: Math.min(bounds().b, Math.max(bounds().t, p.y)) });
  const hookAbove = (x, y) => ({ x, y: Math.max(6, y - bounds().h * 0.45) });
  const setMode = (m) => {
    hero.mode = m;
    el.classList.toggle('idle', m === 'idle');
    el.classList.toggle('fly', m !== 'idle');
    web.classList.toggle('on', m !== 'idle');
  };

  hero.swingTo = (p) => {
    const b = clamp(p);
    const a = { x: hero.x, y: hero.y };
    const hb = bounds();
    const mid = (a.x + b.x) / 2;
    swing = { a, b, t: 0, c: { x: mid, y: Math.min(hb.b + hb.h * 0.05, Math.max(a.y, b.y) + hb.h * 0.14) } };
    anchor = { x: mid, y: Math.max(6, Math.min(a.y, b.y) - hb.h * 0.32) };
    goal = null;
    setMode('swing');
    shSfx.thwip();
    shSfx.whoosh();
  };
  hero.follow = (p) => {
    goal = clamp(p);
    swing = null;
    if (hero.mode !== 'drag') { anchor = hookAbove(goal.x, hero.y); setMode('drag'); shSfx.thwip(); }
  };
  hero.release = () => { goal = null; if (hero.mode === 'drag') setMode('idle'); };

  /** Move one frame (dt in s); true when the hero moved. */
  hero.step = (dt) => {
    const ox = hero.x;
    const oy = hero.y;
    if (swing) {
      swing.t = Math.min(1, swing.t + (dt * 1000) / SWING_MS);
      const t = ease(swing.t);
      const u = 1 - t;
      hero.x = u * u * swing.a.x + 2 * u * t * swing.c.x + t * t * swing.b.x;
      hero.y = u * u * swing.a.y + 2 * u * t * swing.c.y + t * t * swing.b.y;
      if (swing.t >= 1) { swing = null; setMode('idle'); }
    } else if (goal) {
      const k = Math.min(1, dt * 12);
      hero.x += (goal.x - hero.x) * k;
      hero.y += (goal.y - hero.y) * k;
      // the line slants too far: hook a new one above the hero
      if (Math.abs(hero.x - anchor.x) > bounds().w * 0.3) { anchor = hookAbove(hero.x, hero.y); shSfx.thwip(); }
    }
    const dx = hero.x - ox;
    if (Math.abs(dx) > 0.5) hero.facing = dx > 0 ? 1 : -1;
    hero.tilt = Math.max(-25, Math.min(25, dx * 2));
    return Math.abs(dx) + Math.abs(hero.y - oy) > 0.1;
  };

  hero.draw = () => {
    el.style.translate = `calc(${hero.x}px - 50%) calc(${hero.y}px - 40%)`;
    el.classList.toggle('left', hero.facing < 0);
    el.style.setProperty('--tilt', `${hero.tilt || 0}deg`);
    if (hero.mode === 'idle' || !anchor) return;
    // the line from the hook to the hero's raised hand
    if (!size.w) size = { w: el.offsetWidth, h: el.offsetHeight };
    const hx = hero.x + hero.facing * size.w * 0.3;
    const hy = hero.y - size.h * 0.05;
    const len = Math.hypot(hx - anchor.x, hy - anchor.y);
    web.style.transform = `translate(${anchor.x}px, ${anchor.y}px) rotate(${Math.atan2(hy - anchor.y, hx - anchor.x)}rad) scaleX(${len / 1000})`;
  };

  hero.cheer = () => { el.classList.remove('cheer'); void el.offsetWidth; el.classList.add('cheer'); };
  hero.shoot = () => { el.classList.remove('shoot'); void el.offsetWidth; el.classList.add('shoot'); };
  hero.draw();
  return hero;
}
