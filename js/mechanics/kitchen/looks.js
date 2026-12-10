// How the newer dishes look on the plate: the salad and soup bowls (flat
// mode), crêpes and sandwich layers (stack), the fruit skewer, and a silly
// thing sitting on a sushi piece. Drawn in CSS; plate.js puts the classes on.
import { useStyle } from '../../core/style.js';

useStyle('kitchen-looks', `
.k-pizza.k-saladbowl { background: #fffdf5; border: 16px solid #a1887f; box-shadow: inset 0 0 0 6px #8d6e63; }
.k-pizza.k-soupbowl { background: #fff; border: 16px solid #4fc3f7; box-shadow: inset 0 0 0 6px #29b6f6; }
.k-leaves { background: radial-gradient(circle at 30% 30%, #9ccc65 0 16%, transparent 17%), radial-gradient(circle at 68% 34%, #7cb342 0 18%, transparent 19%),
  radial-gradient(circle at 40% 68%, #8bc34a 0 19%, transparent 20%), radial-gradient(circle at 70% 70%, #aed581 0 15%, transparent 16%),
  radial-gradient(circle at 50% 50%, #c5e1a5 0 22%, transparent 23%); }
.k-broth { background: radial-gradient(circle at 40% 35%, #ffcc80, #f4a340 60%, #ef8f2a); }
.k-pancake { height: 32px; width: 100%; margin-top: -4px; background: #e9b25f; border-radius: 18px; box-shadow: inset 0 -7px 0 #c98a3a, inset 0 5px 0 #f6cf8a; }
.k-syrup { height: 20px; width: 92%; margin-top: -4px; background: #d98a00; border-radius: 0 0 10px 10px; opacity: .9;
  clip-path: polygon(0 0, 100% 0, 100% 50%, 82% 50%, 78% 100%, 72% 50%, 40% 50%, 35% 100%, 30% 50%, 0 50%); }
.k-bread { height: 30px; width: 104%; background: #fff3d6; border: 6px solid #d8a15a; border-radius: 16px 16px 8px 8px; box-sizing: border-box; }
.k-ham { height: 12px; width: 100%; background: #f8a5b5; border-radius: 8px; box-shadow: inset 0 -3px 0 #ef7f97; }
.k-skewer { position: relative; display: flex; align-items: center; width: 100%; height: 30%; margin-bottom: 9%; padding-left: 6%; box-sizing: border-box; z-index: 1; }
.k-skewer::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 8px; margin-top: -4px; border-radius: 4px;
  background: linear-gradient(90deg, #a1887f, #d7ccc8 92%, #bcaaa4); }
.k-skewer::after { content: ''; position: absolute; right: -14px; top: 50%; margin-top: -9px; border: 9px solid transparent; border-left: 16px solid #bcaaa4; }
.k-fruit { position: relative; font-size: 60px; line-height: 1; margin-right: -9px; animation: k-slide .35s ease-out; }
@keyframes k-slide { from { transform: translateX(80px); opacity: .2; } }
.k-slice.k-emoji { height: auto; font-size: 38px; text-align: center; margin-bottom: -14px; }
.k-bowl.odd { background: linear-gradient(#fce4ec, #f48fb1); outline: 4px dashed #ec407a; outline-offset: -8px; }
`);
