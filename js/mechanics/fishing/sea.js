// The fishing scene: sky with a little boat, water, creatures swimming at
// their depth, and a hook on a line the child drags around. When the hook
// touches a creature it bites, wiggles and is reeled up with a splash; then
// onCatch(item, el) decides what happens to it.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { colors } from '../../data/basics.js';

useStyle('fishing-sea', `
.fish-scene { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; touch-action: none;
  background: linear-gradient(#b3e5fc 0 18%, #4fc3f7 18%, #0277bd 88%, #f6d58e 88%); box-shadow: var(--shadow); }
.fish-scene svg.line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.fish-boat { position: absolute; left: 4%; top: 7%; font-size: clamp(44px, 8vmin, 76px); line-height: 1; pointer-events: none; }
.fish-deco { position: absolute; bottom: 2%; font-size: clamp(30px, 6vmin, 56px); pointer-events: none; }
.fish-hook { position: absolute; font-size: clamp(34px, 6vmin, 54px); transform: translate(-50%, -20%); pointer-events: none; z-index: 5; }
.fish-crit { position: absolute; transform: translate(-50%, -50%); font-size: clamp(46px, 8.5vmin, 80px); line-height: 1; pointer-events: none; }
.fish-crit .in { display: block; }
.fish-crit.flip .in { transform: scaleX(-1); }
.fish-crit svg { width: 1.3em; height: auto; display: block; }
.fish-crit.bite .in { animation: fish-wiggle .15s infinite; }
@keyframes fish-wiggle { 50% { rotate: 14deg; } }
.fish-splash { position: absolute; font-size: 60px; transform: translate(-50%, -50%); pointer-events: none; animation: fish-splash .7s forwards; }
@keyframes fish-splash { to { transform: translate(-50%, -120%) scale(1.6); opacity: 0; } }
`);

const fishSvg = (hex) => `<svg viewBox="0 0 120 70"><path d="M8 35 C30 0 80 0 98 35 C80 70 30 70 8 35Z" fill="${hex}" stroke="#263238" stroke-width="4"/>
<path d="M96 35 L118 14 L118 56Z" fill="${hex}" stroke="#263238" stroke-width="4" stroke-linejoin="round"/>
<circle cx="30" cy="30" r="7" fill="#fff"/><circle cx="28" cy="30" r="3.5" fill="#263238"/></svg>`;

/** The picture of a catch (also used for the bucket). */
export function catchPicture(item) {
  if (item.e) return h('span', {}, item.e);
  const hex = colors.find((c) => c.id === item.color)?.hex || '#ff7043';
  return h('span', { html: fishSvg(hex) });
}

export function makeSea({ onCatch, isAlive }) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  line.setAttribute('class', 'line');
  line.innerHTML = '<line stroke="#37474f" stroke-width="2"/>';
  const hook = h('div', { class: 'fish-hook' }, '🪝');
  const el = h('div', { class: 'fish-scene', 'data-tap': '' }, h('span', { class: 'fish-boat' }, '🛶'),
    h('span', { class: 'fish-deco', style: { left: '8%' } }, '🪸'), h('span', { class: 'fish-deco', style: { left: '55%' } }, '🌿'),
    h('span', { class: 'fish-deco', style: { left: '86%' } }, '🪸'), line, hook);

  const crits = [];
  let W = 0, H = 0;
  const water = () => H * 0.2;
  const rod = () => ({ x: W * 0.13, y: H * 0.1 });
  const hk = { x: 0, y: 0, tx: 0, ty: 0, mode: 'fish', victim: null };

  function add(item) {
    const node = h('div', { class: 'fish-crit' }, h('span', { class: 'in' }, catchPicture(item)));
    el.append(node);
    const still = item.surprise || item.id === 'shell';
    const depth = item.depth ?? 0.15 + Math.random() * 0.6;
    const c = {
      item, el: node, still,
      x: Math.random() * (W || 800), depth,
      vx: still ? 0 : (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 50) * (item.id === 'crab' ? 0.5 : 1),
      phase: Math.random() * 6,
    };
    crits.push(c);
    return c;
  }

  function place(c, t) {
    const top = water() + 40, bottom = H * 0.86 - 30;
    c.y = top + c.depth * (bottom - top) + (c.still ? 0 : Math.sin(t / 600 + c.phase) * 8);
    c.el.style.left = `${c.x}px`;
    c.el.style.top = `${c.y}px`;
    c.el.classList.toggle('flip', c.vx > 0); // every picture faces left
  }

  function splash(x) {
    const s = h('span', { class: 'fish-splash', style: { left: `${x}px`, top: `${water()}px` } }, '💦');
    el.append(s);
    setTimeout(() => s.remove(), 800);
    sfx.drop();
  }

  let last = performance.now();
  function frame(t) {
    if (!el.isConnected || !isAlive()) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const r = el.getBoundingClientRect();
    if (r.width !== W || r.height !== H) {
      W = r.width; H = r.height;
      if (!hk.x) { hk.x = hk.tx = W * 0.3; hk.y = hk.ty = water() + 30; }
    }
    for (const c of crits) {
      if (c === hk.victim) continue;
      c.x += c.vx * dt;
      if (c.x < -60) c.x = W + 50;
      if (c.x > W + 60) c.x = -50;
      place(c, t);
    }
    if (hk.mode === 'fish') {
      hk.x += (hk.tx - hk.x) * Math.min(1, dt * 8);
      hk.y += (hk.ty - hk.y) * Math.min(1, dt * 8);
      const bite = crits.find((c) => Math.hypot(c.x - hk.x, c.y - (hk.y + 20)) < 44);
      if (bite && hk.y > water()) {
        hk.mode = 'bite';
        hk.victim = bite;
        bite.el.classList.add('bite');
        sfx.flip();
        setTimeout(() => { hk.mode = 'reel'; }, 650);
      }
    } else if (hk.mode === 'reel') {
      const wasUnder = hk.y > water();
      const target = rod();
      hk.x += (target.x + 40 - hk.x) * Math.min(1, dt * 3);
      hk.y += (target.y + 30 - hk.y) * Math.min(1, dt * 3);
      const v = hk.victim;
      v.x = hk.x; v.y = hk.y + 30;
      v.el.style.left = `${v.x}px`;
      v.el.style.top = `${v.y}px`;
      if (wasUnder && hk.y <= water()) splash(hk.x);
      if (Math.hypot(target.x + 40 - hk.x, target.y + 30 - hk.y) < 12) {
        hk.mode = 'caught';
        v.el.classList.remove('bite');
        crits.splice(crits.indexOf(v), 1);
        Promise.resolve(onCatch(v.item, v.el)).then(() => {
          hk.victim = null;
          hk.tx = hk.x; hk.ty = water() + 30;
          hk.mode = 'fish';
        });
      }
    }
    hook.style.left = `${hk.x}px`;
    hook.style.top = `${hk.y}px`;
    const rp = rod();
    const ln = line.firstChild;
    ln.setAttribute('x1', rp.x); ln.setAttribute('y1', rp.y);
    ln.setAttribute('x2', hk.x); ln.setAttribute('y2', hk.y);
    requestAnimationFrame(frame);
  }

  const aim = (e) => {
    if (hk.mode !== 'fish') return;
    const r = el.getBoundingClientRect();
    hk.tx = Math.min(Math.max(e.clientX - r.left, 30), W - 30);
    hk.ty = Math.min(Math.max(e.clientY - r.top - 20, water() + 10), H * 0.9);
  };
  let down = false;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); down = true; aim(e); el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (down) aim(e); });
  el.addEventListener('pointerup', () => { down = false; });
  el.addEventListener('pointercancel', () => { down = false; });

  requestAnimationFrame((t) => { last = t; frame(t); });
  return { el, add, crits, count: () => crits.length };
}
