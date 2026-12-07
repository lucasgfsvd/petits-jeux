// Rocket, part 2: the big red button, the countdown 10 → 0 with rumble and
// smoke, the climb through the clouds, space (touch everything), the way home.
import { h, sleep, shuffle } from '../../core/ui.js';
import { sfx, audioContext, soundOut } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { confetti } from '../../core/celebrate.js';
import { numbers } from '../../data/basics.js';
import { spaceThings } from '../../data/fun-things.js';
import { funPhrase } from '../../data/phrases-fun.js';
import { phrase } from '../../data/phrases.js';
import { makeDraggable } from '../../core/grab.js';

const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });

function rumble(seconds) {
  const ac = audioContext();
  if (!ac) return;
  const len = Math.ceil(ac.sampleRate * seconds);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 220;
  const g = ac.createGain();
  const t = ac.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.6, t + seconds * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(f).connect(g).connect(soundOut());
  src.start(t);
}

function smoke(scene) {
  for (let i = 0; i < 6; i++) {
    const s = h('span', { class: 'rk-smoke', style: { left: `${44 + Math.random() * 12}%` } }, '💨');
    scene.append(s);
    setTimeout(() => s.remove(), 1500);
  }
}

export async function countdownAndLaunch(ctx, scene, rocket) {
  const button = h('button', { class: 'rk-go' }, '🚀');
  scene.append(button);
  ctx.hintTarget = button;
  ctx.ask(() => funPhrase('ready'));
  await new Promise((done) => tap(button, done));
  button.remove();
  ctx._prompt = null;
  const big = h('div', { class: 'rk-count' });
  scene.append(big);
  for (let n = 10; n >= 0; n--) {
    big.textContent = String(n);
    big.classList.remove('pulse'); void big.offsetWidth; big.classList.add('pulse');
    sfx.note(n ? 440 : 880, 0.2);
    if (n === 3) { rocket.classList.add('shake'); rumble(5); }
    if (n <= 3) smoke(scene);
    await Promise.all([ctx.say(word(numbers[n])), sleep(850)]);
    if (!ctx.alive) return;
  }
  big.remove();
  ctx.say(funPhrase('liftoff'));
  scene.classList.add('to-space');
  rocket.classList.add('launch');
  for (let i = 0; i < 6; i++) {
    const c = h('span', { class: 'rk-cloud', style: { left: `${10 + Math.random() * 80}%`, animationDelay: `${i * 0.3}s` } }, '☁️');
    scene.append(c);
  }
  await sleep(2600);
}

/** In space: touch things (they say their names) or drag them around; the 🌍 button flies home. */
export async function visitSpace(ctx, scene, rocket) {
  scene.querySelectorAll('.rk-cloud, .rk-pad, .rk-tower, .rk-smoke').forEach((x) => x.remove());
  scene.classList.add('in-space');
  rocket.classList.remove('launch', 'shake');
  rocket.classList.add('floating');
  const spots = shuffle([[14, 18], [84, 16], [12, 52], [88, 50], [24, 84], [76, 84], [50, 12], [36, 34], [66, 36]]);
  const things = shuffle(spaceThings).slice(0, spots.length).map((t, i) => {
    const el = h('button', { class: 'rk-thing', style: { left: `${spots[i][0]}%`, top: `${spots[i][1]}%` } }, t.e);
    const meet = () => {
      sfx.pop();
      el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
      ctx.say(phrase('itIs', word(t)));
      touched.add(t.id);
      if (touched.size >= 3) home.classList.add('ready');
    };
    // tap: it says its name; drag: float it around space
    makeDraggable(el, { area: scene, onTap: meet, onPick: meet, onDrop: () => true });
    return el;
  });
  const touched = new Set();
  const home = h('button', { class: 'rk-home' }, '🌍');
  scene.append(...things, home);
  ctx.hintTarget = things[0];
  ctx.ask(() => funPhrase('space'));
  await new Promise((done) => tap(home, done));
  ctx.say(funPhrase('goHome'));
  things.forEach((t) => t.remove());
  home.remove();
}

export async function land(ctx, scene, rocket) {
  scene.classList.remove('in-space', 'to-space');
  rocket.classList.remove('floating');
  rocket.classList.add('landing');
  scene.append(h('div', { class: 'rk-pad' }));
  await sleep(2600);
  rocket.classList.remove('landing');
  smoke(scene);
  sfx.fanfare();
  confetti(30);
  await ctx.say(funPhrase('landed'));
}
