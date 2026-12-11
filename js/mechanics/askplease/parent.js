// The parent at the table: a big cartoon papa or maman drawn here in SVG
// (generic, original), so every part of the face can move. The expression is
// a set of data attributes on the <svg> (eyes, brows, mouth, cheeks), read by
// the CSS below; head-level animations are classes (faces.js).
//   parent.set({ eyes: 'cross', mouth: 'tongue' })   parts not given go back to rest
//   parent.anim('ap-shake', 1200)                     a timed animation class
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('askplease-parent', `
.ap-parent { position: absolute; left: 50%; bottom: 40%; width: clamp(200px, 40vmin, 340px); translate: -50% 0; z-index: 2; }
.ap-parent svg { display: block; width: 100%; height: auto; overflow: visible; }
.ap-face * { transform-box: fill-box; transform-origin: center; }
.ap-head { transform-box: view-box !important; transform-origin: 120px 175px !important; }
.ap-pupil, .ap-brow, .ap-cheek, .ap-nose, .ap-eye { transition: transform .25s ease-out; }
.ap-face .ap-m, .ap-face .ap-eyes2 > * { display: none; }
.ap-face[data-mouth="smile"] .ap-m-smile, .ap-face[data-mouth="grin"] .ap-m-grin, .ap-face[data-mouth="o"] .ap-m-o,
.ap-face[data-mouth="bigo"] .ap-m-bigo, .ap-face[data-mouth="tongue"] .ap-m-tongue, .ap-face[data-mouth="puff"] .ap-m-puff,
.ap-face[data-mouth="wavy"] .ap-m-wavy, .ap-face[data-mouth="hmm"] .ap-m-hmm { display: inline; }
.ap-face[data-eyes="happy"] .ap-eye, .ap-face[data-eyes="squint"] .ap-eye, .ap-face[data-eyes="shut"] .ap-eye { display: none; }
.ap-face[data-eyes="happy"] .ap-e-happy, .ap-face[data-eyes="squint"] .ap-e-squint, .ap-face[data-eyes="shut"] .ap-e-shut { display: inline; }
.ap-face[data-eyes="rest"] .ap-eye { animation: ap-blink 4.2s infinite; }
@keyframes ap-blink { 0%, 93%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
.ap-face[data-eyes="cross"] .ap-eye.l .ap-pupil { transform: translate(7px, 3px); }
.ap-face[data-eyes="cross"] .ap-eye.r .ap-pupil { transform: translate(-7px, 3px); }
.ap-face[data-eyes="down"] .ap-pupil { transform: translate(0, 7px); }
.ap-face[data-eyes="side"] .ap-pupil { transform: translate(7px, -2px); }
.ap-face[data-eyes="up"] .ap-pupil { transform: translate(-3px, -7px); }
.ap-face[data-eyes="wide"] .ap-eye { transform: scale(1.3); }
.ap-face[data-eyes="wide"] .ap-pupil { transform: scale(.7); }
.ap-face[data-brows="up"] .ap-brow { transform: translateY(-12px); }
.ap-face[data-brows="hmm"] .ap-brow.l { transform: translateY(-14px) rotate(-10deg); }
.ap-face[data-brows="hmm"] .ap-brow.r { transform: translateY(4px) rotate(10deg); }
.ap-face[data-brows="sad"] .ap-brow.l { transform: rotate(-14deg); }
.ap-face[data-brows="sad"] .ap-brow.r { transform: rotate(14deg); }
.ap-face[data-cheeks="puff"] .ap-cheek { transform: scale(2.1); opacity: .9; }
.ap-face[data-cheeks="puff"] .ap-skin { fill: var(--blush); transition: fill .6s; }
.ap-face[data-cheeks="blush"] .ap-cheek { transform: scale(1.35); opacity: .9; }
`);

const LOOKS = {
  papa: { skin: '#f2c094', blush: '#f5a07e', shade: '#dc9f72', hair: '#5d4037', shirt: '#4fc3f7', collar: '#0288d1' },
  maman: { skin: '#e8b48a', blush: '#f0957a', shade: '#cf9467', hair: '#3e2723', shirt: '#f48fb1', collar: '#d81b60' },
};

const MOUTHS = `
<path class="ap-m ap-m-smile" d="M98,146 Q120,166 142,146" fill="none" stroke="#5d2a2a" stroke-width="5" stroke-linecap="round"/>
<g class="ap-m ap-m-grin"><path d="M94,142 Q120,178 146,142 Z" fill="#6d2b2b"/><path d="M97,143 L143,143 L140,151 L100,151 Z" fill="#fff"/></g>
<ellipse class="ap-m ap-m-o" cx="120" cy="152" rx="8" ry="10" fill="#6d2b2b"/>
<g class="ap-m ap-m-bigo"><ellipse cx="120" cy="156" rx="19" ry="25" fill="#6d2b2b"/><ellipse cx="120" cy="171" rx="11" ry="7" fill="#ef7a85"/></g>
<g class="ap-m ap-m-tongue"><path d="M96,146 Q120,160 144,146" fill="none" stroke="#5d2a2a" stroke-width="5" stroke-linecap="round"/>
  <path d="M109,152 Q108,182 120,182 Q132,182 131,152 Z" fill="#ef7a85" stroke="#c2185b" stroke-width="2"/><path d="M120,156 L120,172" stroke="#c2185b" stroke-width="2"/></g>
<ellipse class="ap-m ap-m-puff" cx="120" cy="152" rx="7" ry="5" fill="#c96b6b"/>
<path class="ap-m ap-m-wavy" d="M94,150 q6,-9 13,0 t13,0 t13,0 t13,0" fill="none" stroke="#5d2a2a" stroke-width="5" stroke-linecap="round"/>
<path class="ap-m ap-m-hmm" d="M102,154 Q112,146 121,151 T140,146" fill="none" stroke="#5d2a2a" stroke-width="5" stroke-linecap="round"/>`;

const eye = (side, cx) => `<g class="ap-eye ${side}"><ellipse cx="${cx}" cy="98" rx="15" ry="17" fill="#fff" stroke="#3a3a3a" stroke-width="3"/>
  <g class="ap-pupil"><circle cx="${cx}" cy="100" r="8" fill="#2b2b2b"/><circle cx="${cx + 3}" cy="96" r="2.6" fill="#fff"/></g></g>`;

const OTHER_EYES = `<g class="ap-eyes2" fill="none" stroke="#3a3a3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
  <g class="ap-e-happy"><path d="M82,102 Q95,86 108,102"/><path d="M132,102 Q145,86 158,102"/></g>
  <g class="ap-e-squint"><path d="M84,90 L104,99 L84,108"/><path d="M156,90 L136,99 L156,108"/></g>
  <g class="ap-e-shut"><path d="M82,99 L108,99"/><path d="M132,99 L158,99"/></g></g>`;

function hairBack(who, c) {
  if (who === 'papa') return '';
  return `<path d="M44,110 C30,40 80,20 120,22 C160,20 210,40 196,110 C206,160 200,196 186,214 L54,214 C40,196 34,160 44,110 Z" fill="${c.hair}"/>
    <circle cx="120" cy="22" r="24" fill="${c.hair}"/>`;
}

function hairFront(who, c) {
  if (who === 'papa') {
    return `<path d="M52,96 C46,40 88,18 122,20 C160,18 198,42 188,96 C184,70 172,54 150,47 C146,55 134,57 126,49 C116,57 98,57 92,47 C72,51 58,70 52,96 Z" fill="${c.hair}"/>`;
  }
  return `<path d="M50,100 C46,44 88,26 122,28 C158,26 196,46 190,100 C180,70 156,50 124,48 C104,50 74,64 50,100 Z" fill="${c.hair}"/>
    <circle cx="51" cy="132" r="5" fill="#ffd54f"/><circle cx="189" cy="132" r="5" fill="#ffd54f"/>`;
}

function svgOf(who) {
  const c = LOOKS[who];
  return `<svg class="ap-face" viewBox="0 0 240 270" style="--blush:${c.blush}" aria-hidden="true">
  ${hairBack(who, c)}
  <path d="M30,270 C30,214 66,196 120,196 C174,196 210,214 210,270 Z" fill="${c.shirt}"/>
  <path d="M100,196 L120,222 L140,196 Z" fill="${c.collar}"/>
  <rect x="104" y="160" width="32" height="40" rx="12" fill="${c.shade}"/>
  <g class="ap-head">
    <circle cx="52" cy="110" r="14" fill="${c.shade}"/><circle cx="188" cy="110" r="14" fill="${c.shade}"/>
    <ellipse class="ap-skin" cx="120" cy="108" rx="68" ry="74" fill="${c.skin}"/>
    ${hairFront(who, c)}
    <ellipse class="ap-cheek" cx="80" cy="130" rx="14" ry="9" fill="#ff8a80" opacity=".55"/>
    <ellipse class="ap-cheek" cx="160" cy="130" rx="14" ry="9" fill="#ff8a80" opacity=".55"/>
    ${eye('l', 95)}${eye('r', 145)}${OTHER_EYES}
    <path class="ap-brow l" d="M80,72 Q95,63 110,71" fill="none" stroke="${c.hair}" stroke-width="7" stroke-linecap="round"/>
    <path class="ap-brow r" d="M130,71 Q145,63 160,72" fill="none" stroke="${c.hair}" stroke-width="7" stroke-linecap="round"/>
    <ellipse class="ap-nose" cx="120" cy="121" rx="11" ry="9" fill="${c.shade}"/>
    ${MOUTHS}
  </g>
</svg>`;
}

const REST = { eyes: 'rest', brows: 'rest', mouth: 'smile', cheeks: 'rest' };

/** → { el, svg, set(state), anim(cls, ms) } for 'papa' or 'maman'. */
export function makeParent(who) {
  const el = h('div', { class: `ap-parent ap-${who}`, html: svgOf(who) });
  const svg = el.firstElementChild;
  const timers = new Map();
  const parent = {
    el,
    svg,
    who,
    set(state = {}) {
      for (const [k, v] of Object.entries({ ...REST, ...state })) svg.dataset[k] = v;
    },
    anim(cls, ms = 1200) {
      clearTimeout(timers.get(cls));
      svg.classList.remove(cls);
      void svg.getBoundingClientRect();
      svg.classList.add(cls);
      timers.set(cls, setTimeout(() => svg.classList.remove(cls), ms));
    },
  };
  parent.set();
  return parent;
}
