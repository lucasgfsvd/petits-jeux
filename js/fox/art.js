// The fox, drawn here in plain SVG: the same little orange fox with a blue
// scarf as the hero of the jump game (mechanics/jump/draw-actors.js), sitting
// and waving (the arm is the group .fox-wave, turned by CSS at its shoulder).
export const foxArt = () => `<svg viewBox="0 0 100 104" aria-hidden="true">
  <ellipse cx="50" cy="99" rx="30" ry="4" fill="rgba(0,0,0,.15)"/>
  <ellipse cx="79" cy="80" rx="22" ry="10" transform="rotate(-38 79 80)" fill="#f57c00"/>
  <ellipse cx="92" cy="64" rx="8" ry="6" transform="rotate(-38 92 64)" fill="#fff"/>
  <ellipse cx="50" cy="76" rx="23" ry="23" fill="#fb8c00"/>
  <ellipse cx="50" cy="82" rx="13" ry="15" fill="#fff3e0"/>
  <ellipse cx="38" cy="97" rx="9" ry="5" fill="#5d3a1a"/>
  <ellipse cx="62" cy="97" rx="9" ry="5" fill="#5d3a1a"/>
  <ellipse cx="31" cy="76" rx="6" ry="12" transform="rotate(14 31 76)" fill="#ef6c00"/>
  <g class="fox-wave">
    <path d="M66 64 Q80 50 82 34" stroke="#ef6c00" stroke-width="11" stroke-linecap="round" fill="none"/>
    <circle cx="82" cy="31" r="7" fill="#5d3a1a"/>
  </g>
  <rect x="32" y="52" width="36" height="8" rx="4" fill="#1e88e5"/>
  <path d="M58 58 L64 72 L56 72 Z" fill="#1565c0"/>
  <path d="M31 30 L28 6 L46 20 Z" fill="#fb8c00"/><path d="M33 26 L31 12 L41 21 Z" fill="#5d3a1a"/>
  <path d="M69 30 L72 6 L54 20 Z" fill="#fb8c00"/><path d="M67 26 L69 12 L59 21 Z" fill="#5d3a1a"/>
  <circle cx="50" cy="35" r="21" fill="#fb8c00"/>
  <path d="M30 38 Q50 64 70 38 Q60 48 50 47 Q40 48 30 38 Z" fill="#fff3e0"/>
  <circle cx="42" cy="32" r="3.4" fill="#3e2723"/><circle cx="58" cy="32" r="3.4" fill="#3e2723"/>
  <circle cx="43" cy="31" r="1" fill="#fff"/><circle cx="59" cy="31" r="1" fill="#fff"/>
  <ellipse cx="50" cy="42" rx="4" ry="3" fill="#3e2723"/>
  <path d="M45 47 Q50 51 55 47" stroke="#3e2723" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</svg>`;

// The fox's paw, the showing hand (core/guide.js): an orange pointing hand —
// one finger up, the others curled, a white cuff. Drawn 100 × 100 px, the
// fingertip at about (31, 5) px (guide.js TIP).
const S = 'stroke="#8d4a00" stroke-width="3" stroke-linejoin="round"';
export const pawArt = () => `<svg class="paw" viewBox="0 0 84 84" width="100" height="100" aria-hidden="true">
  <rect x="12" y="70" width="48" height="13" rx="6" fill="#fff" ${S}/>
  <rect x="13" y="34" width="54" height="42" rx="17" fill="#fb8c00" ${S}/>
  <circle cx="62" cy="48" r="9" fill="#fb8c00" ${S}/>
  <circle cx="54" cy="41" r="9.5" fill="#fb8c00" ${S}/>
  <circle cx="43" cy="39" r="10" fill="#fb8c00" ${S}/>
  <rect x="17" y="2" width="19" height="52" rx="9.5" fill="#fb8c00" ${S}/>
  <path d="M12 52 Q22 46 34 56 Q36 62 28 64 Q18 64 12 58 Z" fill="#ef6c00" ${S}/>
</svg>`;
