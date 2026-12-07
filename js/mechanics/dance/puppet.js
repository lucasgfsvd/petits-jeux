// A posable dancer: one SVG with rotating arms and legs, moved around a
// stage. The pose is plain numbers (degrees "raised" per limb, 0 = hanging
// down) so the instructions can be checked against it (moves.js); the finger
// handling lives in limbs.js.
// Mirror rule: the puppet faces the child, so the limb drawn on the RIGHT of
// the screen (.arm-r/.leg-r) is "la main droite" / みぎて — the child's right.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('dance-puppet', `
.dn-puppet { position: absolute; left: 50%; bottom: 5%; height: 78%; transform: translateX(calc(-50% + var(--x, 0px))); transition: transform .35s ease-out; touch-action: none; }
.dn-puppet.dragging { transition: none; }
.dn-body { height: 100%; transform-origin: 50% 100%; transition: transform .25s ease-out; }
.dn-body .figure { height: 100%; width: auto; display: block; overflow: visible; }
.dn-puppet.dragging .limb, .dn-puppet.posing .limb { transition: none !important; }
.dn-puppet .limb { transition: transform .5s ease-out; }
.dn-body.duck { transform: translateY(12%) scaleY(.8); }
.dn-body.jump { animation: dn-jump .7s ease-out; }
.dn-body.spin { animation: dn-spin .8s ease-in-out; }
.dn-body.happy { animation: dn-happy .6s ease-in-out; }
@keyframes dn-jump { 40% { transform: translateY(-28%) scaleY(1.05); } 70% { transform: translateY(-8%); } }
@keyframes dn-spin { to { transform: rotateY(360deg); } }
@keyframes dn-happy { 30% { transform: translateY(-8%) rotate(-6deg); } 65% { transform: translateY(-4%) rotate(6deg); } }
.dn-grab { fill: #fff; fill-opacity: .001; cursor: grab; }
.dn-ring { fill: none; stroke: #ffd54f; stroke-width: 7; stroke-dasharray: 14 9; opacity: 0; }
.dn-ring.on { opacity: 1; animation: dn-ring 1s linear infinite; }
@keyframes dn-ring { to { stroke-dashoffset: -46; } }
.dn-spin-btn { position: absolute; left: 50%; top: -9%; transform: translateX(-50%); font-size: 40px; width: 70px; height: 70px;
  border-radius: 50%; background: #fff; box-shadow: var(--shadow); }
.dn-spin-btn.on { animation: hint .8s ease-in-out infinite; }
`);

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs) => {
  const el = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
};

// Where each grabbable part is, in the SVG's own units.
export const PARTS = {
  handL: { group: '.arm-l', pivot: [61, 146], at: [61, 236], side: 1 },
  handR: { group: '.arm-r', pivot: [139, 146], at: [139, 236], side: -1 },
  kneeL: { group: '.leg-l', pivot: [86, 232], at: [86, 330], side: 1 },
  kneeR: { group: '.leg-r', pivot: [114, 232], at: [114, 330], side: -1 },
};
// How far each limb may turn (degrees "raised", 0 = hanging down; negative =
// across the body, used for clapping).
export const LIMITS = { handL: [-70, 185], handR: [-70, 185], kneeL: [-15, 100], kneeR: [-15, 100] };

export function makePuppet(svgString) {
  const body = h('div', { class: 'dn-body', html: svgString });
  const spinBtn = h('button', { class: 'dn-spin-btn', 'aria-label': 'spin' }, '🔄');
  const el = h('div', { class: 'dn-puppet' }, body, spinBtn);
  const svg = body.querySelector('svg');
  const pose = { handL: 0, handR: 0, kneeL: 0, kneeR: 0, x: 0, xFrac: 0, ducking: false };
  const rings = {};
  const grabs = {};

  for (const [id, p] of Object.entries(PARTS)) {
    const g = svg.querySelector(p.group);
    const [x, y] = p.at;
    rings[id] = svgEl('circle', { cx: x, cy: y, r: 30, class: 'dn-ring' });
    // Hands are far apart: round zones. The legs are close together, so each
    // leg gets a tall oval along it (never overlapping the other leg's).
    grabs[id] = id.startsWith('hand')
      ? svgEl('circle', { cx: x, cy: y, r: 38, class: 'dn-grab', 'data-part': id })
      : svgEl('ellipse', { cx: x, cy: 300, rx: 13, ry: 62, class: 'dn-grab', 'data-part': id });
    g.append(rings[id], grabs[id]);
  }
  rings.body = svgEl('ellipse', { cx: 100, cy: 150, rx: 74, ry: 130, class: 'dn-ring' });
  grabs.body = svgEl('ellipse', { cx: 100, cy: 150, rx: 60, ry: 120, class: 'dn-grab', 'data-part': 'body' });
  // The body grab sits under the limbs so a hand in front of the belly wins.
  svg.insertBefore(grabs.body, svg.querySelector('.arm-l'));
  svg.append(rings.body);

  function applyLimb(id) {
    const r = pose[id] * PARTS[id].side;
    svg.querySelector(PARTS[id].group).style.transform = `rotate(${r}deg)`;
  }

  const api = {
    el, body, svg, pose, grabs, spinBtn,
    /** Set a limb's raise (clamped) and redraw it. */
    setLimb(id, deg) {
      const [lo, hi] = LIMITS[id];
      pose[id] = Math.max(lo, Math.min(hi, deg));
      applyLimb(id);
    },
    /** Move sideways by px (clamped to the stage); xFrac is -1…1. */
    setX(px, halfWidth) {
      const lim = halfWidth * 0.62;
      pose.x = Math.max(-lim, Math.min(lim, px));
      pose.xFrac = halfWidth ? pose.x / lim : 0;
      el.style.setProperty('--x', `${pose.x}px`);
    },
    setDuck(on) { pose.ducking = on; body.classList.toggle('duck', on); },
    play(cls) {
      body.classList.remove('jump', 'spin', 'happy');
      void body.offsetWidth;
      body.classList.add(cls);
      setTimeout(() => body.classList.remove(cls), 900);
    },
    /** Limbs drift back to hanging down (not the position on stage). */
    relax() { ['handL', 'handR', 'kneeL', 'kneeR'].forEach((id) => api.setLimb(id, 0)); },
    /** Glow the part(s) to move; [] switches every glow off. */
    glow(parts) {
      Object.entries(rings).forEach(([id, r]) => r.classList.toggle('on', parts.includes(id)));
      spinBtn.classList.toggle('on', parts.includes('spin'));
    },
    /** A part's anchor point on screen (for the hint arrow and for drags). */
    screenPoint(x, y) {
      const m = svg.getScreenCTM();
      const p = svg.createSVGPoint();
      p.x = x; p.y = y;
      const s = p.matrixTransform(m);
      return { x: s.x, y: s.y };
    },
  };
  return api;
}
