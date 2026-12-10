// A tower falling: the blocks tip over the side they hang to, tumble to the
// floor and roll away, with a wooden crash and a giggle. Animations only (no
// per-frame code); sound through soundOut().
import { audioContext, soundOut, sfx } from '../../core/sfx.js';
import { sleep } from '../../core/ui.js';

/** A wooden crash: a burst of noise and a low thud. */
export function crash() {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * 0.6);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3 * (i % 2200 < 900 ? 1 : 0.35);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1400;
  const g = ac.createGain();
  g.gain.value = 0.35;
  src.connect(lp).connect(g).connect(out);
  src.start(t);
  const osc = ac.createOscillator();
  const og = ac.createGain();
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.3);
  og.gain.setValueAtTime(0.3, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  osc.connect(og).connect(out);
  osc.start(t);
  osc.stop(t + 0.4);
}

/** Hi hi hi: three quick high notes. */
export async function giggle() {
  for (const f of [1180, 1320, 1480]) { sfx.note(f, 0.09); await sleep(110); }
}

/**
 * Tip the blocks over (dir -1 left, 1 right) and roll them off. items:
 * [{ el, drop }] (drop: px down to the floor); u: the block size. Resolves when gone.
 */
export async function tumble(items, dir, u) {
  crash();
  const runs = items.map(({ el, drop }, i) => {
    const far = dir * u * (1.2 + i * 0.5);
    el.style.transformOrigin = dir > 0 ? '100% 100%' : '0% 100%';
    const base = el.style.transform;
    return el.animate([
      { transform: `${base} rotate(0deg)` },
      { transform: `${base} rotate(${dir * 25}deg)`, offset: 0.25 },
      { transform: `${base} translate(${far}px, ${drop}px) rotate(${dir * 100}deg)`, offset: 0.75, opacity: 1 },
      { transform: `${base} translate(${far * 1.6}px, ${drop}px) rotate(${dir * 200}deg)`, opacity: 0 },
    ], { duration: 950 + i * 80, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  });
  giggle();
  await Promise.all(runs);
  for (const { el } of items) el.remove();
}
